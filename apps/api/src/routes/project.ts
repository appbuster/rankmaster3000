import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const projectCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  domain: z.string().min(1, 'Domain is required'),
  description: z.string().optional(),
  isActive: z.boolean(),
  userId: z.string().min(1, 'User ID is required'),
});

const projectUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  domain: z.string().min(1, 'Domain is required').optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  userId: z.string().min(1, 'User ID is required').optional(),
});

const projectParamsSchema = z.object({
  id: z.string().min(1, 'ID is required'),
});

const projectQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  userId: z.string().optional(),
  isActive: z.boolean().optional(),
});

type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
type ProjectParams = z.infer<typeof projectParamsSchema>;
type ProjectQuery = z.infer<typeof projectQuerySchema>;

interface ProjectRequest extends FastifyRequest {
  body: ProjectCreateInput | ProjectUpdateInput;
  params: ProjectParams;
  query: ProjectQuery;
}

async function auditLog(
  prisma: PrismaClient,
  action: string,
  entityType: string,
  entityId: string,
  userId?: string,
  oldData?: any,
  newData?: any
): Promise<void> {
  try {
    await prisma.auditLog?.create({
      data: {
        action,
        entityType,
        entityId,
        userId,
        oldData: oldData ? JSON.stringify(oldData) : null,
        newData: newData ? JSON.stringify(newData) : null,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error('Audit log failed:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List projects
  app.get('/projects', async (request: FastifyRequest<{ Querystring: ProjectQuery }>, reply: FastifyReply) => {
    try {
      const query = projectQuerySchema.parse(request.query);
      const { page, limit, userId, isActive } = query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (userId) where.userId = userId;
      if (isActive !== undefined) where.isActive = isActive;

      const [projects, total] = await Promise.all([
        prisma.project.findMany({
          where,
          skip,
          take: limit,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            keywords: {
              select: {
                id: true,
                keyword: true,
              },
            },
            competitors: {
              select: {
                id: true,
                name: true,
                domain: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.project.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return reply.send({
        data: projects,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Get single project
  app.get('/projects/:id', async (request: FastifyRequest<{ Params: ProjectParams }>, reply: FastifyReply) => {
    try {
      const params = projectParamsSchema.parse(request.params);

      const project = await prisma.project.findUnique({
        where: { id: params.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          keywords: {
            select: {
              id: true,
              keyword: true,
            },
          },
          competitors: {
            select: {
              id: true,
              name: true,
              domain: true,
            },
          },
        },
      });

      if (!project) {
        return reply.status(404).send({
          error: 'Project not found',
        });
      }

      return reply.send({ data: project });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Create project
  app.post('/projects', async (request: FastifyRequest<{ Body: ProjectCreateInput }>, reply: FastifyReply) => {
    try {
      const data = projectCreateSchema.parse(request.body);

      // Verify user exists
      const userExists = await prisma.user.findUnique({
        where: { id: data.userId },
      });

      if (!userExists) {
        return reply.status(400).send({
          error: 'Invalid user ID',
        });
      }

      const project = await prisma.project.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          keywords: true,
          competitors: true,
        },
      });

      await auditLog(
        prisma,
        'CREATE',
        'Project',
        project.id,
        data.userId,
        null,
        project
      );

      return reply.status(201).send({ data: project });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Update project
  app.put('/projects/:id', async (request: FastifyRequest<{ Params: ProjectParams; Body: ProjectUpdateInput }>, reply: FastifyReply) => {
    try {
      const params = projectParamsSchema.parse(request.params);
      const data = projectUpdateSchema.parse(request.body);

      const existingProject = await prisma.project.findUnique({
        where: { id: params.id },
      });

      if (!existingProject) {
        return reply.status(404).send({
          error: 'Project not found',
        });
      }

      // Verify user exists if userId is being updated
      if (data.userId) {
        const userExists = await prisma.user.findUnique({
          where: { id: data.userId },
        });

        if (!userExists) {
          return reply.status(400).send({
            error: 'Invalid user ID',
          });
        }
      }

      const project = await prisma.project.update({
        where: { id: params.id },
        data,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          keywords: {
            select: {
              id: true,
              keyword: true,
            },
          },
          competitors: {
            select: {
              id: true,
              name: true,
              domain: true,
            },
          },
        },
      });

      await auditLog(
        prisma,
        'UPDATE',
        'Project',
        project.id,
        data.userId || existingProject.userId,
        existingProject,
        project
      );

      return reply.send({ data: project });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Delete project
  app.delete('/projects/:id', async (request: FastifyRequest<{ Params: ProjectParams }>, reply: FastifyReply) => {
    try {
      const params = projectParamsSchema.parse(request.params);

      const existingProject = await prisma.project.findUnique({
        where: { id: params.id },
      });

      if (!existingProject) {
        return reply.status(404).send({
          error: 'Project not found',
        });
      }

      await prisma.project.delete({
        where: { id: params.id },
      });

      await auditLog(
        prisma,
        'DELETE',
        'Project',
        params.id,
        existingProject.userId,
        existingProject,
        null
      );

      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });
}