import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const CompetitorCreateSchema = z.object({
  domain: z.string().min(1),
  name: z.string().min(1),
  isActive: z.boolean(),
  projectId: z.string().min(1),
});

const CompetitorUpdateSchema = z.object({
  domain: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  projectId: z.string().min(1).optional(),
});

const CompetitorParamsSchema = z.object({
  id: z.string().min(1),
});

const CompetitorQuerySchema = z.object({
  projectId: z.string().optional(),
  isActive: z.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  const auditLog = async (action: string, entityId: string, userId?: string, changes?: any) => {
    try {
      await prisma.auditLog.create({
        data: {
          action,
          entityType: 'Competitor',
          entityId,
          userId,
          changes,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      app.log.error('Failed to create audit log:', error);
    }
  };

  // List competitors
  app.get('/competitors', {
    schema: {
      querystring: CompetitorQuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { projectId, isActive, page, limit } = request.query as z.infer<typeof CompetitorQuerySchema>;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (projectId) where.projectId = projectId;
      if (isActive !== undefined) where.isActive = isActive;

      const [competitors, total] = await Promise.all([
        prisma.competitor.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            project: true,
            competitorRankings: true,
          },
        }),
        prisma.competitor.count({ where }),
      ]);

      return {
        data: competitors,
        meta: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      app.log.error('Failed to list competitors:', error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Get competitor by ID
  app.get('/competitors/:id', {
    schema: {
      params: CompetitorParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof CompetitorParamsSchema>;

      const competitor = await prisma.competitor.findUnique({
        where: { id },
        include: {
          project: true,
          competitorRankings: true,
        },
      });

      if (!competitor) {
        return reply.code(404).send({ error: 'Competitor not found' });
      }

      return { data: competitor };
    } catch (error) {
      app.log.error('Failed to get competitor:', error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Create competitor
  app.post('/competitors', {
    schema: {
      body: CompetitorCreateSchema,
    },
  }, async (request, reply) => {
    try {
      const data = request.body as z.infer<typeof CompetitorCreateSchema>;

      // Verify project exists
      const project = await prisma.project.findUnique({
        where: { id: data.projectId },
      });

      if (!project) {
        return reply.code(400).send({ error: 'Project not found' });
      }

      const competitor = await prisma.competitor.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          project: true,
          competitorRankings: true,
        },
      });

      await auditLog('CREATE', competitor.id, request.user?.id, data);

      reply.code(201).send({ data: competitor });
    } catch (error) {
      app.log.error('Failed to create competitor:', error);
      if (error.code === 'P2002') {
        reply.code(409).send({ error: 'Competitor already exists' });
      } else {
        reply.code(500).send({ error: 'Internal server error' });
      }
    }
  });

  // Update competitor
  app.put('/competitors/:id', {
    schema: {
      params: CompetitorParamsSchema,
      body: CompetitorUpdateSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof CompetitorParamsSchema>;
      const data = request.body as z.infer<typeof CompetitorUpdateSchema>;

      // Check if competitor exists
      const existingCompetitor = await prisma.competitor.findUnique({
        where: { id },
      });

      if (!existingCompetitor) {
        return reply.code(404).send({ error: 'Competitor not found' });
      }

      // Verify project exists if projectId is being updated
      if (data.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: data.projectId },
        });

        if (!project) {
          return reply.code(400).send({ error: 'Project not found' });
        }
      }

      const competitor = await prisma.competitor.update({
        where: { id },
        data,
        include: {
          project: true,
          competitorRankings: true,
        },
      });

      await auditLog('UPDATE', id, request.user?.id, data);

      return { data: competitor };
    } catch (error) {
      app.log.error('Failed to update competitor:', error);
      if (error.code === 'P2002') {
        reply.code(409).send({ error: 'Competitor data conflicts with existing record' });
      } else {
        reply.code(500).send({ error: 'Internal server error' });
      }
    }
  });

  // Delete competitor
  app.delete('/competitors/:id', {
    schema: {
      params: CompetitorParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof CompetitorParamsSchema>;

      // Check if competitor exists
      const existingCompetitor = await prisma.competitor.findUnique({
        where: { id },
      });

      if (!existingCompetitor) {
        return reply.code(404).send({ error: 'Competitor not found' });
      }

      // Check for related records
      const relatedRankings = await prisma.competitorRanking.count({
        where: { competitorId: id },
      });

      if (relatedRankings > 0) {
        return reply.code(400).send({ 
          error: 'Cannot delete competitor with existing rankings' 
        });
      }

      await prisma.competitor.delete({
        where: { id },
      });

      await auditLog('DELETE', id, request.user?.id, { deletedCompetitor: existingCompetitor });

      reply.code(204).send();
    } catch (error) {
      app.log.error('Failed to delete competitor:', error);
      if (error.code === 'P2003') {
        reply.code(400).send({ error: 'Cannot delete competitor due to related records' });
      } else {
        reply.code(500).send({ error: 'Internal server error' });
      }
    }
  });
}