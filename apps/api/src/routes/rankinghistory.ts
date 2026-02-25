import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const rankingHistoryCreateSchema = z.object({
  id: z.string(),
  position: z.number().optional(),
  url: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  checkedAt: z.string().datetime(),
  serpFeatures: z.string().optional(),
  keywordId: z.string()
});

const rankingHistoryUpdateSchema = z.object({
  position: z.number().optional(),
  url: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  checkedAt: z.string().datetime().optional(),
  serpFeatures: z.string().optional(),
  keywordId: z.string().optional()
});

const rankingHistoryQuerySchema = z.object({
  page: z.string().transform(Number).optional().default('1'),
  limit: z.string().transform(Number).optional().default('10'),
  keywordId: z.string().optional()
});

const rankingHistoryParamsSchema = z.object({
  id: z.string()
});

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List ranking histories
  app.get<{
    Querystring: z.infer<typeof rankingHistoryQuerySchema>;
  }>('/ranking-histories', {
    schema: {
      querystring: rankingHistoryQuerySchema
    }
  }, async (request, reply) => {
    try {
      const { page, limit, keywordId } = request.query;
      const skip = (page - 1) * limit;

      const where = keywordId ? { keywordId } : {};

      const [rankingHistories, total] = await Promise.all([
        prisma.rankingHistory.findMany({
          where,
          include: {
            keyword: true
          },
          skip,
          take: limit,
          orderBy: { checkedAt: 'desc' }
        }),
        prisma.rankingHistory.count({ where })
      ]);

      return {
        data: rankingHistories,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      app.log.error('Error listing ranking histories:', error);
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Get ranking history by ID
  app.get<{
    Params: z.infer<typeof rankingHistoryParamsSchema>;
  }>('/ranking-histories/:id', {
    schema: {
      params: rankingHistoryParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      const rankingHistory = await prisma.rankingHistory.findUnique({
        where: { id },
        include: {
          keyword: true
        }
      });

      if (!rankingHistory) {
        return reply.code(404).send({ error: 'Ranking history not found' });
      }

      return { data: rankingHistory };
    } catch (error) {
      app.log.error('Error getting ranking history:', error);
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Create ranking history
  app.post<{
    Body: z.infer<typeof rankingHistoryCreateSchema>;
  }>('/ranking-histories', {
    schema: {
      body: rankingHistoryCreateSchema
    }
  }, async (request, reply) => {
    try {
      const data = request.body;

      // Verify keyword exists
      const keyword = await prisma.keyword.findUnique({
        where: { id: data.keywordId }
      });

      if (!keyword) {
        return reply.code(400).send({ error: 'Keyword not found' });
      }

      const rankingHistory = await prisma.rankingHistory.create({
        data: {
          ...data,
          checkedAt: new Date(data.checkedAt)
        },
        include: {
          keyword: true
        }
      });

      // Audit log
      app.log.info('Ranking history created', {
        action: 'CREATE',
        entity: 'RankingHistory',
        entityId: rankingHistory.id,
        userId: request.user?.id,
        timestamp: new Date().toISOString(),
        data: rankingHistory
      });

      return reply.code(201).send({ data: rankingHistory });
    } catch (error) {
      app.log.error('Error creating ranking history:', error);
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Update ranking history
  app.put<{
    Params: z.infer<typeof rankingHistoryParamsSchema>;
    Body: z.infer<typeof rankingHistoryUpdateSchema>;
  }>('/ranking-histories/:id', {
    schema: {
      params: rankingHistoryParamsSchema,
      body: rankingHistoryUpdateSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const data = request.body;

      // Check if ranking history exists
      const existingRankingHistory = await prisma.rankingHistory.findUnique({
        where: { id }
      });

      if (!existingRankingHistory) {
        return reply.code(404).send({ error: 'Ranking history not found' });
      }

      // Verify keyword exists if updating keywordId
      if (data.keywordId) {
        const keyword = await prisma.keyword.findUnique({
          where: { id: data.keywordId }
        });

        if (!keyword) {
          return reply.code(400).send({ error: 'Keyword not found' });
        }
      }

      const updateData = {
        ...data,
        ...(data.checkedAt && { checkedAt: new Date(data.checkedAt) })
      };

      const rankingHistory = await prisma.rankingHistory.update({
        where: { id },
        data: updateData,
        include: {
          keyword: true
        }
      });

      // Audit log
      app.log.info('Ranking history updated', {
        action: 'UPDATE',
        entity: 'RankingHistory',
        entityId: rankingHistory.id,
        userId: request.user?.id,
        timestamp: new Date().toISOString(),
        previousData: existingRankingHistory,
        newData: rankingHistory
      });

      return { data: rankingHistory };
    } catch (error) {
      app.log.error('Error updating ranking history:', error);
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Delete ranking history
  app.delete<{
    Params: z.infer<typeof rankingHistoryParamsSchema>;
  }>('/ranking-histories/:id', {
    schema: {
      params: rankingHistoryParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      // Check if ranking history exists
      const existingRankingHistory = await prisma.rankingHistory.findUnique({
        where: { id }
      });

      if (!existingRankingHistory) {
        return reply.code(404).send({ error: 'Ranking history not found' });
      }

      await prisma.rankingHistory.delete({
        where: { id }
      });

      // Audit log
      app.log.info('Ranking history deleted', {
        action: 'DELETE',
        entity: 'RankingHistory',
        entityId: id,
        userId: request.user?.id,
        timestamp: new Date().toISOString(),
        deletedData: existingRankingHistory
      });

      return reply.code(204).send();
    } catch (error) {
      app.log.error('Error deleting ranking history:', error);
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });
}