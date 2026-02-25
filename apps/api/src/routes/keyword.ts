import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const SearchEngineEnum = z.enum(['GOOGLE', 'BING', 'YAHOO', 'DUCKDUCKGO']);
const DeviceEnum = z.enum(['DESKTOP', 'MOBILE', 'TABLET']);

const KeywordSchema = z.object({
  id: z.string(),
  term: z.string(),
  searchEngine: SearchEngineEnum,
  location: z.string().optional(),
  device: DeviceEnum,
  createdAt: z.date(),
  isActive: z.boolean(),
  projectId: z.string(),
});

const CreateKeywordSchema = z.object({
  term: z.string().min(1, 'Term is required'),
  searchEngine: SearchEngineEnum,
  location: z.string().optional(),
  device: DeviceEnum,
  isActive: z.boolean().default(true),
  projectId: z.string().min(1, 'Project ID is required'),
});

const UpdateKeywordSchema = z.object({
  term: z.string().min(1).optional(),
  searchEngine: SearchEngineEnum.optional(),
  location: z.string().optional(),
  device: DeviceEnum.optional(),
  isActive: z.boolean().optional(),
  projectId: z.string().min(1).optional(),
});

const KeywordParamsSchema = z.object({
  id: z.string(),
});

const KeywordQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('10'),
  projectId: z.string().optional(),
  searchEngine: SearchEngineEnum.optional(),
  device: DeviceEnum.optional(),
  isActive: z.string().transform((val) => val === 'true').pipe(z.boolean()).optional(),
});

interface KeywordRequest extends FastifyRequest {
  body: z.infer<typeof CreateKeywordSchema> | z.infer<typeof UpdateKeywordSchema>;
  params: z.infer<typeof KeywordParamsSchema>;
  query: z.infer<typeof KeywordQuerySchema>;
}

async function logAudit(
  prisma: PrismaClient,
  action: string,
  entityId: string,
  userId?: string,
  changes?: object
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'Keyword',
        entityId,
        userId,
        changes: changes ? JSON.stringify(changes) : null,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List keywords
  app.get('/keywords', async (request: KeywordRequest, reply: FastifyReply) => {
    try {
      const query = KeywordQuerySchema.parse(request.query);
      const { page, limit, projectId, searchEngine, device, isActive } = query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (projectId) where.projectId = projectId;
      if (searchEngine) where.searchEngine = searchEngine;
      if (device) where.device = device;
      if (isActive !== undefined) where.isActive = isActive;

      const [keywords, total] = await Promise.all([
        prisma.keyword.findMany({
          where,
          skip,
          take: limit,
          include: {
            project: true,
            rankingHistories: {
              take: 1,
              orderBy: { createdAt: 'desc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.keyword.count({ where }),
      ]);

      return {
        data: keywords,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors,
        });
      }
      
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch keywords',
      });
    }
  });

  // Get keyword by ID
  app.get('/keywords/:id', async (request: KeywordRequest, reply: FastifyReply) => {
    try {
      const { id } = KeywordParamsSchema.parse(request.params);

      const keyword = await prisma.keyword.findUnique({
        where: { id },
        include: {
          project: true,
          rankingHistories: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });

      if (!keyword) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Keyword not found',
        });
      }

      return { data: keyword };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch keyword',
      });
    }
  });

  // Create keyword
  app.post('/keywords', async (request: KeywordRequest, reply: FastifyReply) => {
    try {
      const data = CreateKeywordSchema.parse(request.body);

      // Verify project exists
      const project = await prisma.project.findUnique({
        where: { id: data.projectId },
      });

      if (!project) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Project not found',
        });
      }

      const keyword = await prisma.keyword.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          project: true,
        },
      });

      await logAudit(
        prisma,
        'CREATE',
        keyword.id,
        (request as any).userId,
        data
      );

      return reply.status(201).send({ data: keyword });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to create keyword',
      });
    }
  });

  // Update keyword
  app.put('/keywords/:id', async (request: KeywordRequest, reply: FastifyReply) => {
    try {
      const { id } = KeywordParamsSchema.parse(request.params);
      const data = UpdateKeywordSchema.parse(request.body);

      // Check if keyword exists
      const existingKeyword = await prisma.keyword.findUnique({
        where: { id },
      });

      if (!existingKeyword) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Keyword not found',
        });
      }

      // Verify project exists if projectId is being updated
      if (data.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: data.projectId },
        });

        if (!project) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Project not found',
          });
        }
      }

      const keyword = await prisma.keyword.update({
        where: { id },
        data,
        include: {
          project: true,
        },
      });

      await logAudit(
        prisma,
        'UPDATE',
        keyword.id,
        (request as any).userId,
        { before: existingKeyword, after: data }
      );

      return { data: keyword };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to update keyword',
      });
    }
  });

  // Delete keyword
  app.delete('/keywords/:id', async (request: KeywordRequest, reply: FastifyReply) => {
    try {
      const { id } = KeywordParamsSchema.parse(request.params);

      const existingKeyword = await prisma.keyword.findUnique({
        where: { id },
      });

      if (!existingKeyword) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Keyword not found',
        });
      }

      await prisma.$transaction(async (tx) => {
        // Delete related ranking histories first
        await tx.rankingHistory.deleteMany({
          where: { keywordId: id },
        });

        // Delete the keyword
        await tx.keyword.delete({
          where: { id },
        });
      });

      await logAudit(
        prisma,
        'DELETE',
        id,
        (request as any).userId,
        existingKeyword
      );

      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors,
        });
      }

      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete keyword',
      });
    }
  });
}