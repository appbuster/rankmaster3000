import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

// Validation schemas
const AlertTypeEnum = z.enum(['PRICE', 'VOLUME', 'TECHNICAL', 'NEWS', 'CUSTOM']);

const CreateAlertSchema = z.object({
  type: AlertTypeEnum,
  condition: z.string().min(1, 'Condition is required'),
  isActive: z.boolean(),
  keywordId: z.string().min(1, 'Keyword ID is required')
});

const UpdateAlertSchema = z.object({
  type: AlertTypeEnum.optional(),
  condition: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  lastTriggeredAt: z.string().datetime().optional(),
  keywordId: z.string().min(1).optional()
});

const GetAlertParamsSchema = z.object({
  id: z.string().min(1, 'Alert ID is required')
});

const ListAlertsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  type: AlertTypeEnum.optional(),
  isActive: z.coerce.boolean().optional(),
  keywordId: z.string().optional()
});

type CreateAlertBody = z.infer<typeof CreateAlertSchema>;
type UpdateAlertBody = z.infer<typeof UpdateAlertSchema>;
type GetAlertParams = z.infer<typeof GetAlertParamsSchema>;
type ListAlertsQuery = z.infer<typeof ListAlertsQuerySchema>;

// Audit logger
const auditLog = (action: string, entityId: string, userId?: string, changes?: any) => {
  console.log(`[AUDIT] ${new Date().toISOString()} - Action: ${action}, Entity: Alert, ID: ${entityId}, User: ${userId || 'system'}`, changes ? { changes } : '');
};

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  
  // List alerts
  app.get<{
    Querystring: ListAlertsQuery;
  }>('/alerts', {
    schema: {
      querystring: ListAlertsQuerySchema,
      response: {
        200: z.object({
          data: z.array(z.object({
            id: z.string(),
            type: AlertTypeEnum,
            condition: z.string(),
            isActive: z.boolean(),
            lastTriggeredAt: z.string().datetime().nullable(),
            createdAt: z.string().datetime(),
            keywordId: z.string(),
            keyword: z.object({
              id: z.string(),
              name: z.string()
            }).optional()
          })),
          pagination: z.object({
            page: z.number(),
            limit: z.number(),
            total: z.number(),
            totalPages: z.number()
          })
        })
      }
    }
  }, async (request: FastifyRequest<{ Querystring: ListAlertsQuery }>, reply: FastifyReply) => {
    try {
      const { page, limit, type, isActive, keywordId } = request.query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (type) where.type = type;
      if (isActive !== undefined) where.isActive = isActive;
      if (keywordId) where.keywordId = keywordId;

      const [alerts, total] = await Promise.all([
        prisma.alert.findMany({
          where,
          skip,
          take: limit,
          include: {
            keyword: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }),
        prisma.alert.count({ where })
      ]);

      return reply.send({
        data: alerts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get alert by ID
  app.get<{
    Params: GetAlertParams;
  }>('/alerts/:id', {
    schema: {
      params: GetAlertParamsSchema,
      response: {
        200: z.object({
          id: z.string(),
          type: AlertTypeEnum,
          condition: z.string(),
          isActive: z.boolean(),
          lastTriggeredAt: z.string().datetime().nullable(),
          createdAt: z.string().datetime(),
          keywordId: z.string(),
          keyword: z.object({
            id: z.string(),
            name: z.string()
          }).optional()
        }),
        404: z.object({
          error: z.string()
        })
      }
    }
  }, async (request: FastifyRequest<{ Params: GetAlertParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const alert = await prisma.alert.findUnique({
        where: { id },
        include: {
          keyword: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      if (!alert) {
        return reply.status(404).send({ error: 'Alert not found' });
      }

      return reply.send(alert);
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create alert
  app.post<{
    Body: CreateAlertBody;
  }>('/alerts', {
    schema: {
      body: CreateAlertSchema,
      response: {
        201: z.object({
          id: z.string(),
          type: AlertTypeEnum,
          condition: z.string(),
          isActive: z.boolean(),
          lastTriggeredAt: z.string().datetime().nullable(),
          createdAt: z.string().datetime(),
          keywordId: z.string()
        }),
        400: z.object({
          error: z.string()
        }),
        404: z.object({
          error: z.string()
        })
      }
    }
  }, async (request: FastifyRequest<{ Body: CreateAlertBody }>, reply: FastifyReply) => {
    try {
      const alertData = request.body;

      // Verify keyword exists
      const keywordExists = await prisma.keyword.findUnique({
        where: { id: alertData.keywordId }
      });

      if (!keywordExists) {
        return reply.status(404).send({ error: 'Keyword not found' });
      }

      const alert = await prisma.alert.create({
        data: {
          ...alertData,
          createdAt: new Date()
        }
      });

      auditLog('CREATE', alert.id, request.headers['user-id'] as string, alertData);

      return reply.status(201).send(alert);
    } catch (error) {
      app.log.error(error);
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ error: error.errors[0].message });
      }
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update alert
  app.put<{
    Params: GetAlertParams;
    Body: UpdateAlertBody;
  }>('/alerts/:id', {
    schema: {
      params: GetAlertParamsSchema,
      body: UpdateAlertSchema,
      response: {
        200: z.object({
          id: z.string(),
          type: AlertTypeEnum,
          condition: z.string(),
          isActive: z.boolean(),
          lastTriggeredAt: z.string().datetime().nullable(),
          createdAt: z.string().datetime(),
          keywordId: z.string()
        }),
        400: z.object({
          error: z.string()
        }),
        404: z.object({
          error: z.string()
        })
      }
    }
  }, async (request: FastifyRequest<{ Params: GetAlertParams; Body: UpdateAlertBody }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      // Check if alert exists
      const existingAlert = await prisma.alert.findUnique({
        where: { id }
      });

      if (!existingAlert) {
        return reply.status(404).send({ error: 'Alert not found' });
      }

      // Verify keyword exists if keywordId is being updated
      if (updateData.keywordId) {
        const keywordExists = await prisma.keyword.findUnique({
          where: { id: updateData.keywordId }
        });

        if (!keywordExists) {
          return reply.status(404).send({ error: 'Keyword not found' });
        }
      }

      // Parse lastTriggeredAt if provided
      const parsedUpdateData = {
        ...updateData,
        ...(updateData.lastTriggeredAt && { lastTriggeredAt: new Date(updateData.lastTriggeredAt) })
      };

      const alert = await prisma.alert.update({
        where: { id },
        data: parsedUpdateData
      });

      auditLog('UPDATE', id, request.headers['user-id'] as string, updateData);

      return reply.send(alert);
    } catch (error) {
      app.log.error(error);
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ error: error.errors[0].message });
      }
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete alert
  app.delete<{
    Params: GetAlertParams;
  }>('/alerts/:id', {
    schema: {
      params: GetAlertParamsSchema,
      response: {
        204: z.null(),
        404: z.object({
          error: z.string()
        })
      }
    }
  }, async (request: FastifyRequest<{ Params: GetAlertParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      // Check if alert exists
      const existingAlert = await prisma.alert.findUnique({
        where: { id }
      });

      if (!existingAlert) {
        return reply.status(404).send({ error: 'Alert not found' });
      }

      await prisma.alert.delete({
        where: { id }
      });

      auditLog('DELETE', id, request.headers['user-id'] as string);

      return reply.status(204).send();
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}