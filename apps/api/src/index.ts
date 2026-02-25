import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';
import pino from 'pino';
import { registerUserRoutes } from './routes/user.js';
import { registerProjectRoutes } from './routes/project.js';
import { registerKeywordRoutes } from './routes/keyword.js';
import { registerRankingHistoryRoutes } from './routes/rankinghistory.js';
import { registerCompetitorRoutes } from './routes/competitor.js';
import { registerCompetitorRankingRoutes } from './routes/competitorranking.js';
import { registerReportRoutes } from './routes/report.js';
import { registerAlertRoutes } from './routes/alert.js';
import { registerRankingRoutes } from './routes/ranking.js';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
const prisma = new PrismaClient();
const app = Fastify({ logger });

await app.register(cors, {
  origin: process.env.WEB_URL || 'http://localhost:3000',
  credentials: true,
});

app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  registerUserRoutes(app, prisma);
  registerProjectRoutes(app, prisma);
  registerKeywordRoutes(app, prisma);
  registerRankingHistoryRoutes(app, prisma);
  registerCompetitorRoutes(app, prisma);
  registerCompetitorRankingRoutes(app, prisma);
  registerReportRoutes(app, prisma);
  registerAlertRoutes(app, prisma);
  registerRankingRoutes(app, prisma);

const port = parseInt(process.env.PORT || '3001');
const host = process.env.HOST || '0.0.0.0';

try {
  await app.listen({ port, host });
  logger.info(`API server running on ${host}:${port}`);
} catch (err) {
  logger.error(err);
  process.exit(1);
}
