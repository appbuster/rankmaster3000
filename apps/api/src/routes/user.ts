import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const userCreateSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  isActive: z.boolean().default(true)
});

const userUpdateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  lastLoginAt: z.string().datetime().optional()
});

const userParamsSchema = z.object({
  id: z.string().uuid()
});

const userQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  isActive: z.enum(['true', 'false']).optional().transform(val => val ? val === 'true' : undefined),
  search: z.string().optional()
});

interface AuditLogger {
  logCreate: (entity: string, id: string, data: any) => Promise<void>;
  logUpdate: (entity: string, id: string, data: any) => Promise<void>;
  logDelete: (entity: string, id: string) => Promise<void>;
}

class DefaultAuditLogger implements AuditLogger {
  async logCreate(entity: string, id: string, data: any): Promise<void> {
    console.log(`[AUDIT] Created ${entity} ${id}:`, JSON.stringify(data));
  }

  async logUpdate(entity: string, id: string, data: any): Promise<void> {
    console.log(`[AUDIT] Updated ${entity} ${id}:`, JSON.stringify(data));
  }

  async logDelete(entity: string, id: string): Promise<void> {
    console.log(`[AUDIT] Deleted ${entity} ${id}`);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient, auditLogger: AuditLogger = new DefaultAuditLogger()) {
  
  // List users
  app.get('/users', {
    schema: {
      querystring: userQuerySchema._def.schema,
      response: {
        200: z.object({
          data: z.array(z.object({
            id: z.string(),
            email: z.string(),
            name: z.string(),
            createdAt: z.string(),
            lastLoginAt: z.string().nullable(),
            isActive: z.boolean(),
            projects: z.array(z.object({ id: z.string(), name: z.string() })).optional(),
            reports: z.array(z.object({ id: z.string(), title: z.string() })).optional()
          })),
          total: z.number(),
          page: z.number(),
          limit: z.number()
        })
      }
    }
  }, async (request, reply) => {
    try {
      const query = userQuerySchema.parse(request.query);
      const skip = (query.page - 1) * query.limit;

      const where = {
        ...(query.isActive !== undefined && { isActive: query.isActive }),
        ...(query.search && {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' as const } },
            { email: { contains: query.search, mode: 'insensitive' as const } }
          ]
        })
      };

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: query.limit,
          orderBy: { createdAt: 'desc' },
          include: {
            projects: { select: { id: true, name: true } },
            reports: { select: { id: true, title: true } }
          }
        }),
        prisma.user.count({ where })
      ]);

      return {
        data: users,
        total,
        page: query.page,
        limit: query.limit
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.code(400).send({ error: 'Invalid query parameters', details: error.errors });
        return;
      }
      app.log.error(error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Get user by ID
  app.get('/users/:id', {
    schema: {
      params: userParamsSchema._def.schema,
      response: {
        200: z.object({
          id: z.string(),
          email: z.string(),
          name: z.string(),
          createdAt: z.string(),
          lastLoginAt: z.string().nullable(),
          isActive: z.boolean(),
          projects: z.array(z.object({ id: z.string(), name: z.string() })),
          reports: z.array(z.object({ id: z.string(), title: z.string() }))
        })
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = userParamsSchema.parse(request.params);

      const user = await prisma.user.findUnique({
        where: { id },
        include: {
          projects: { select: { id: true, name: true } },
          reports: { select: { id: true, title: true } }
        }
      });

      if (!user) {
        reply.code(404).send({ error: 'User not found' });
        return;
      }

      return user;
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.code(400).send({ error: 'Invalid parameters', details: error.errors });
        return;
      }
      app.log.error(error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Create user
  app.post('/users', {
    schema: {
      body: userCreateSchema._def.schema,
      response: {
        201: z.object({
          id: z.string(),
          email: z.string(),
          name: z.string(),
          createdAt: z.string(),
          lastLoginAt: z.string().nullable(),
          isActive: z.boolean()
        })
      }
    }
  }, async (request, reply) => {
    try {
      const userData = userCreateSchema.parse(request.body);

      // Check if user with email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      if (existingUser) {
        reply.code(409).send({ error: 'User with this email already exists' });
        return;
      }

      const user = await prisma.user.create({
        data: {
          ...userData,
          createdAt: new Date()
        }
      });

      await auditLogger.logCreate('User', user.id, userData);

      reply.code(201).send(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.code(400).send({ error: 'Invalid request body', details: error.errors });
        return;
      }
      app.log.error(error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Update user
  app.put('/users/:id', {
    schema: {
      params: userParamsSchema._def.schema,
      body: userUpdateSchema._def.schema,
      response: {
        200: z.object({
          id: z.string(),
          email: z.string(),
          name: z.string(),
          createdAt: z.string(),
          lastLoginAt: z.string().nullable(),
          isActive: z.boolean()
        })
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = userParamsSchema.parse(request.params);
      const updateData = userUpdateSchema.parse(request.body);

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id }
      });

      if (!existingUser) {
        reply.code(404).send({ error: 'User not found' });
        return;
      }

      // Check if email is being updated and if it conflicts with another user
      if (updateData.email && updateData.email !== existingUser.email) {
        const emailConflict = await prisma.user.findUnique({
          where: { email: updateData.email }
        });

        if (emailConflict) {
          reply.code(409).send({ error: 'User with this email already exists' });
          return;
        }
      }

      const processedData = {
        ...updateData,
        ...(updateData.lastLoginAt && { lastLoginAt: new Date(updateData.lastLoginAt) })
      };

      const user = await prisma.user.update({
        where: { id },
        data: processedData
      });

      await auditLogger.logUpdate('User', user.id, updateData);

      return user;
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.code(400).send({ error: 'Invalid request', details: error.errors });
        return;
      }
      app.log.error(error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Delete user
  app.delete('/users/:id', {
    schema: {
      params: userParamsSchema._def.schema,
      response: {
        204: z.null()
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = userParamsSchema.parse(request.params);

      const existingUser = await prisma.user.findUnique({
        where: { id },
        include: {
          projects: { select: { id: true } },
          reports: { select: { id: true } }
        }
      });

      if (!existingUser) {
        reply.code(404).send({ error: 'User not found' });
        return;
      }

      // Check if user has related records
      if (existingUser.projects.length > 0 || existingUser.reports.length > 0) {
        reply.code(409).send({ 
          error: 'Cannot delete user with existing projects or reports',
          details: {
            projectCount: existingUser.projects.length,
            reportCount: existingUser.reports.length
          }
        });
        return;
      }

      await prisma.user.delete({
        where: { id }
      });

      await auditLogger.logDelete('User', id);

      reply.code(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.code(400).send({ error: 'Invalid parameters', details: error.errors });
        return;
      }
      app.log.error(error);
      reply.code(500).send({ error: 'Internal server error' });
    }
  });
}