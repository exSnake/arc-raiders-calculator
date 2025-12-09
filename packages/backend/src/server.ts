import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { PrismaClient } from '@prisma/client';

// Routes
import itemRoutes from './routes/itemRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import recycleRoutes from './routes/recycleRoutes.js';
import optimizationRoutes from './routes/optimizationRoutes.js';

// Middleware
import { errorHandler } from './middleware/errorHandler.js';

const prisma = new PrismaClient();

const server = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
});

// Register plugins
await server.register(cors, {
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
});

await server.register(rateLimit, {
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  timeWindow: parseInt(process.env.RATE_LIMIT_TIME_WINDOW || '60000'),
});

// Decorate server with Prisma client
server.decorate('prisma', prisma);

// Health check
server.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Register routes
await server.register(itemRoutes, { prefix: '/api/items' });
await server.register(recipeRoutes, { prefix: '/api/recipes' });
await server.register(recycleRoutes, { prefix: '/api/recycle-rules' });
await server.register(optimizationRoutes, { prefix: '/api/optimize' });

// Error handler
server.setErrorHandler(errorHandler);

// Graceful shutdown
const shutdown = async () => {
  server.log.info('Shutting down gracefully...');
  await prisma.$disconnect();
  await server.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3000');
    const host = process.env.HOST || '0.0.0.0';

    await server.listen({ port, host });
    server.log.info(`Server listening on ${host}:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();

// TypeScript module augmentation
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}
