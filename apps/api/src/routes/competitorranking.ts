import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const competitorRankingSchema = z.object({
  id: z.string(),
  position: z.number().optional(),
  url: z.string().optional(),
  checkedAt: z.date(),
  competitorId: z.string(),
  keywordId: z.string(),
});

const createCompetitorRankingSchema = z.object({
  position: z.number().optional(),
  url: z.string().optional(),
  checkedAt: z.date(),
  competitorId: z.string(),
  keywordId: z.string(),
});

const updateCompetitorRankingSchema = z.object({
  position: z.number().optional(),
  url: z.string().optional(),
  checkedAt: z.date().optional(),
  competitorId: z.string().optional(),
  keywordId: z.string().optional(),
});

const queryParamsSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  competitorId: z.string().optional(),
  keywordId: z.string().optional(),
});

const idParamsSchema = z.object({
  id: z.string(),
});

interface ListQuery {
  page?: number;
  limit?: number;
  competitorId?: string;
  keywordId?: string;
}

interface IdParams {
  id: string;
}

interface CreateBody {
  position?: number;
  url?: string;
  checkedAt: Date;
  competitorId: string;
  keywordId: string;
}

interface UpdateBody {
  position?: number;
  url?: string;
  checkedAt?: Date;
  competitorId?: string;
  keywordId?: string;
}

async function logAudit(
  prisma: PrismaClient,
  action: string,
  entityId: string,
  userId?: string,
  oldData?: any,
  newData?: any
) {
  try {
    await prisma.$executeRaw`
      INSERT INTO audit_logs (action, entity_type, entity_id, user_id, old_data, new_data, timestamp)
      VALUES (${action}, 'CompetitorRanking', ${entityId}, ${userId || null}, ${JSON.stringify(oldData)}, ${JSON.stringify(newData)}, NOW())
    `;
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List competitor rankings
  app.get<{ Querystring: ListQuery }>(
    '/competitor-rankings',
    {
      schema: {
        querystring: queryParamsSchema,
      },
    },
    async (request: FastifyRequest<{ Querystring: ListQuery }>, reply: FastifyReply) => {
      try {
        const { page = 1, limit = 20, competitorId, keywordId } = request.query;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (competitorId) where.competitorId = competitorId;
        if (keywordId) where.keywordId = keywordId;

        const [competitorRankings, total] = await Promise.all([
          prisma.competitorRanking.findMany({
            where,
            skip,
            take: limit,
            include: {
              competitor: true,
              keyword: true,
            },
            orderBy: { checkedAt: 'desc' },
          }),
          prisma.competitorRanking.count({ where }),
        ]);

        return {
          data: competitorRankings,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        };
      } catch (error) {
        app.log.error('Failed to list competitor rankings:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to retrieve competitor rankings',
        });
      }
    }
  );

  // Get competitor ranking by ID
  app.get<{ Params: IdParams }>(
    '/competitor-rankings/:id',
    {
      schema: {
        params: idParamsSchema,
      },
    },
    async (request: FastifyRequest<{ Params: IdParams }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;

        const competitorRanking = await prisma.competitorRanking.findUnique({
          where: { id },
          include: {
            competitor: true,
            keyword: true,
          },
        });

        if (!competitorRanking) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Competitor ranking not found',
          });
        }

        return { data: competitorRanking };
      } catch (error) {
        app.log.error('Failed to get competitor ranking:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to retrieve competitor ranking',
        });
      }
    }
  );

  // Create competitor ranking
  app.post<{ Body: CreateBody }>(
    '/competitor-rankings',
    {
      schema: {
        body: createCompetitorRankingSchema,
      },
    },
    async (request: FastifyRequest<{ Body: CreateBody }>, reply: FastifyReply) => {
      try {
        const data = request.body;

        // Verify competitor exists
        const competitor = await prisma.competitor.findUnique({
          where: { id: data.competitorId },
        });
        if (!competitor) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Competitor not found',
          });
        }

        // Verify keyword exists
        const keyword = await prisma.keyword.findUnique({
          where: { id: data.keywordId },
        });
        if (!keyword) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Keyword not found',
          });
        }

        const competitorRanking = await prisma.competitorRanking.create({
          data,
          include: {
            competitor: true,
            keyword: true,
          },
        });

        await logAudit(
          prisma,
          'CREATE',
          competitorRanking.id,
          request.user?.id,
          null,
          competitorRanking
        );

        return reply.status(201).send({ data: competitorRanking });
      } catch (error) {
        app.log.error('Failed to create competitor ranking:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to create competitor ranking',
        });
      }
    }
  );

  // Update competitor ranking
  app.patch<{ Params: IdParams; Body: UpdateBody }>(
    '/competitor-rankings/:id',
    {
      schema: {
        params: idParamsSchema,
        body: updateCompetitorRankingSchema,
      },
    },
    async (request: FastifyRequest<{ Params: IdParams; Body: UpdateBody }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;
        const data = request.body;

        const existingCompetitorRanking = await prisma.competitorRanking.findUnique({
          where: { id },
        });

        if (!existingCompetitorRanking) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Competitor ranking not found',
          });
        }

        // Verify competitor exists if updating competitorId
        if (data.competitorId) {
          const competitor = await prisma.competitor.findUnique({
            where: { id: data.competitorId },
          });
          if (!competitor) {
            return reply.status(400).send({
              error: 'Bad Request',
              message: 'Competitor not found',
            });
          }
        }

        // Verify keyword exists if updating keywordId
        if (data.keywordId) {
          const keyword = await prisma.keyword.findUnique({
            where: { id: data.keywordId },
          });
          if (!keyword) {
            return reply.status(400).send({
              error: 'Bad Request',
              message: 'Keyword not found',
            });
          }
        }

        const updatedCompetitorRanking = await prisma.competitorRanking.update({
          where: { id },
          data,
          include: {
            competitor: true,
            keyword: true,
          },
        });

        await logAudit(
          prisma,
          'UPDATE',
          id,
          request.user?.id,
          existingCompetitorRanking,
          updatedCompetitorRanking
        );

        return { data: updatedCompetitorRanking };
      } catch (error) {
        app.log.error('Failed to update competitor ranking:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to update competitor ranking',
        });
      }
    }
  );

  // Delete competitor ranking
  app.delete<{ Params: IdParams }>(
    '/competitor-rankings/:id',
    {
      schema: {
        params: idParamsSchema,
      },
    },
    async (request: FastifyRequest<{ Params: IdParams }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;

        const existingCompetitorRanking = await prisma.competitorRanking.findUnique({
          where: { id },
        });

        if (!existingCompetitorRanking) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Competitor ranking not found',
          });
        }

        await prisma.competitorRanking.delete({
          where: { id },
        });

        await logAudit(
          prisma,
          'DELETE',
          id,
          request.user?.id,
          existingCompetitorRanking,
          null
        );

        return reply.status(204).send();
      } catch (error) {
        app.log.error('Failed to delete competitor ranking:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to delete competitor ranking',
        });
      }
    }
  );
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: string;
    };
  }
}