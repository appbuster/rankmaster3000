import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const ReportTypeEnum = z.enum(['PERFORMANCE', 'ANALYTICS', 'SUMMARY', 'CUSTOM']);

const ReportCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: ReportTypeEnum,
  config: z.string().min(1, 'Config is required'),
  userId: z.string().min(1, 'User ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
});

const ReportUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  type: ReportTypeEnum.optional(),
  config: z.string().min(1).optional(),
  lastGeneratedAt: z.string().datetime().optional(),
  userId: z.string().min(1).optional(),
  projectId: z.string().min(1).optional(),
});

const ReportParamsSchema = z.object({
  id: z.string().min(1, 'Report ID is required'),
});

const ReportQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  userId: z.string().optional(),
  projectId: z.string().optional(),
  type: ReportTypeEnum.optional(),
});

interface ReportRequest extends FastifyRequest {
  body: z.infer<typeof ReportCreateSchema> | z.infer<typeof ReportUpdateSchema>;
  params: z.infer<typeof ReportParamsSchema>;
  query: z.infer<typeof ReportQuerySchema>;
}

async function logAudit(prisma: PrismaClient, action: string, entityId: string, userId?: string, changes?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'Report',
        entityId,
        userId,
        changes: changes ? JSON.stringify(changes) : null,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List reports
  app.get('/reports', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = ReportQuerySchema.parse(request.query);
      const { page, limit, userId, projectId, type } = query;
      const skip = (page - 1) * limit;

      const where = {
        ...(userId && { userId }),
        ...(projectId && { projectId }),
        ...(type && { type }),
      };

      const [reports, total] = await Promise.all([
        prisma.report.findMany({
          where,
          skip,
          take: limit,
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            project: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.report.count({ where }),
      ]);

      return reply.send({
        data: reports,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      console.error('Error fetching reports:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Get report by ID
  app.get('/reports/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = ReportParamsSchema.parse(request.params);

      const report = await prisma.report.findUnique({
        where: { id },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
        },
      });

      if (!report) {
        return reply.status(404).send({
          error: 'Report not found',
        });
      }

      return reply.send({ data: report });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      console.error('Error fetching report:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Create report
  app.post('/reports', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = ReportCreateSchema.parse(request.body);

      // Verify user and project exist
      const [userExists, projectExists] = await Promise.all([
        prisma.user.findUnique({ where: { id: data.userId } }),
        prisma.project.findUnique({ where: { id: data.projectId } }),
      ]);

      if (!userExists) {
        return reply.status(400).send({
          error: 'User not found',
        });
      }

      if (!projectExists) {
        return reply.status(400).send({
          error: 'Project not found',
        });
      }

      const report = await prisma.report.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
        },
      });

      await logAudit(prisma, 'CREATE', report.id, data.userId, data);

      return reply.status(201).send({ data: report });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      console.error('Error creating report:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Update report
  app.put('/reports/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = ReportParamsSchema.parse(request.params);
      const data = ReportUpdateSchema.parse(request.body);

      const existingReport = await prisma.report.findUnique({
        where: { id },
      });

      if (!existingReport) {
        return reply.status(404).send({
          error: 'Report not found',
        });
      }

      // Verify user and project exist if they're being updated
      if (data.userId || data.projectId) {
        const checks = [];
        if (data.userId) {
          checks.push(prisma.user.findUnique({ where: { id: data.userId } }));
        }
        if (data.projectId) {
          checks.push(prisma.project.findUnique({ where: { id: data.projectId } }));
        }

        const results = await Promise.all(checks);
        
        if (data.userId && !results[0]) {
          return reply.status(400).send({
            error: 'User not found',
          });
        }
        
        if (data.projectId && !results[data.userId ? 1 : 0]) {
          return reply.status(400).send({
            error: 'Project not found',
          });
        }
      }

      const updateData: any = { ...data };
      if (data.lastGeneratedAt) {
        updateData.lastGeneratedAt = new Date(data.lastGeneratedAt);
      }

      const report = await prisma.report.update({
        where: { id },
        data: updateData,
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
        },
      });

      await logAudit(prisma, 'UPDATE', id, report.userId, {
        before: existingReport,
        after: data,
      });

      return reply.send({ data: report });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      console.error('Error updating report:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Delete report
  app.delete('/reports/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = ReportParamsSchema.parse(request.params);

      const existingReport = await prisma.report.findUnique({
        where: { id },
      });

      if (!existingReport) {
        return reply.status(404).send({
          error: 'Report not found',
        });
      }

      await prisma.report.delete({
        where: { id },
      });

      await logAudit(prisma, 'DELETE', id, existingReport.userId, existingReport);

      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.errors,
        });
      }
      console.error('Error deleting report:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });
}