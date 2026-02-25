import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const SearchEngineEnum = z.enum(['google', 'bing', 'yahoo', 'duckduckgo']);

const RankingSchema = z.object({
  id: z.string(),
  keywordId: z.string(),
  position: z.number().optional(),
  previousPosition: z.number().optional(),
  url: z.string().url().optional(),
  searchEngine: SearchEngineEnum,
  lastChecked: z.string().datetime(),
  change: z.number().optional(),
  isTracked: z.boolean(),
});

const CreateRankingSchema = RankingSchema.omit({ id: true });
const UpdateRankingSchema = RankingSchema.omit({ id: true }).partial();

const ListRankingsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  keywordId: z.string().optional(),
  searchEngine: SearchEngineEnum.optional(),
  isTracked: z.coerce.boolean().optional(),
});

const RankingParamsSchema = z.object({
  id: z.string(),
});

type CreateRankingBody = z.infer<typeof CreateRankingSchema>;
type UpdateRankingBody = z.infer<typeof UpdateRankingSchema>;
type ListRankingsQuery = z.infer<typeof ListRankingsQuerySchema>;
type RankingParams = z.infer<typeof RankingParamsSchema>;

async function auditLog(
  prisma: PrismaClient,
  action: string,
  entityId: string,
  userId?: string,
  changes?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'Ranking',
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
  // List rankings
  app.get<{
    Querystring: ListRankingsQuery;
  }>('/rankings', {
    schema: {
      querystring: ListRankingsQuerySchema,
      response: {
        200: z.object({
          data: z.array(RankingSchema),
          pagination: z.object({
            page: z.number(),
            limit: z.number(),
            total: z.number(),
            totalPages: z.number(),
          }),
        }),
      },
    },
  }, async (request: FastifyRequest<{ Querystring: ListRankingsQuery }>, reply: FastifyReply) => {
    try {
      const { page, limit, keywordId, searchEngine, isTracked } = request.query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (keywordId) where.keywordId = keywordId;
      if (searchEngine) where.searchEngine = searchEngine;
      if (isTracked !== undefined) where.isTracked = isTracked;

      const [rankings, total] = await Promise.all([
        prisma.ranking.findMany({
          where,
          skip,
          take: limit,
          orderBy: { lastChecked: 'desc' },
          include: { keyword: true },
        }),
        prisma.ranking.count({ where }),
      ]);

      return reply.send({
        data: rankings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get ranking by ID
  app.get<{
    Params: RankingParams;
  }>('/rankings/:id', {
    schema: {
      params: RankingParamsSchema,
      response: {
        200: RankingSchema,
        404: z.object({ error: z.string() }),
      },
    },
  }, async (request: FastifyRequest<{ Params: RankingParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const ranking = await prisma.ranking.findUnique({
        where: { id },
        include: { keyword: true },
      });

      if (!ranking) {
        return reply.status(404).send({ error: 'Ranking not found' });
      }

      return reply.send(ranking);
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create ranking
  app.post<{
    Body: CreateRankingBody;
  }>('/rankings', {
    schema: {
      body: CreateRankingSchema,
      response: {
        201: RankingSchema,
        400: z.object({ error: z.string() }),
      },
    },
  }, async (request: FastifyRequest<{ Body: CreateRankingBody }>, reply: FastifyReply) => {
    try {
      const data = request.body;

      // Verify keyword exists
      const keyword = await prisma.keyword.findUnique({
        where: { id: data.keywordId },
      });

      if (!keyword) {
        return reply.status(400).send({ error: 'Keyword not found' });
      }

      const ranking = await prisma.ranking.create({
        data: {
          ...data,
          id: crypto.randomUUID(),
          lastChecked: new Date(data.lastChecked),
        },
        include: { keyword: true },
      });

      await auditLog(prisma, 'CREATE', ranking.id, request.user?.id, data);

      return reply.status(201).send(ranking);
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update ranking
  app.put<{
    Params: RankingParams;
    Body: UpdateRankingBody;
  }>('/rankings/:id', {
    schema: {
      params: RankingParamsSchema,
      body: UpdateRankingSchema,
      response: {
        200: RankingSchema,
        404: z.object({ error: z.string() }),
        400: z.object({ error: z.string() }),
      },
    },
  }, async (request: FastifyRequest<{ Params: RankingParams; Body: UpdateRankingBody }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const data = request.body;

      // Check if ranking exists
      const existingRanking = await prisma.ranking.findUnique({
        where: { id },
      });

      if (!existingRanking) {
        return reply.status(404).send({ error: 'Ranking not found' });
      }

      // Verify keyword exists if keywordId is being updated
      if (data.keywordId) {
        const keyword = await prisma.keyword.findUnique({
          where: { id: data.keywordId },
        });

        if (!keyword) {
          return reply.status(400).send({ error: 'Keyword not found' });
        }
      }

      const updateData: any = { ...data };
      if (data.lastChecked) {
        updateData.lastChecked = new Date(data.lastChecked);
      }

      const ranking = await prisma.ranking.update({
        where: { id },
        data: updateData,
        include: { keyword: true },
      });

      await auditLog(prisma, 'UPDATE', id, request.user?.id, data);

      return reply.send(ranking);
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete ranking
  app.delete<{
    Params: RankingParams;
  }>('/rankings/:id', {
    schema: {
      params: RankingParamsSchema,
      response: {
        204: z.void(),
        404: z.object({ error: z.string() }),
      },
    },
  }, async (request: FastifyRequest<{ Params: RankingParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const existingRanking = await prisma.ranking.findUnique({
        where: { id },
      });

      if (!existingRanking) {
        return reply.status(404).send({ error: 'Ranking not found' });
      }

      await prisma.ranking.delete({
        where: { id },
      });

      await auditLog(prisma, 'DELETE', id, request.user?.id);

      return reply.status(204).send();
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}