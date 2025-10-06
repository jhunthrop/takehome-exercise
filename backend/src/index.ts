import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { logger } from './utils/logger';
import { connectToDatabase } from './database/connection';
import { connectToRedis } from './cache/redis';
import { runMigrations } from './database/migrate';
import { eventsRouter } from './routes/events';
import { incidentsRouter } from './routes/incidents';
import { errorHandler } from './middleware/errorHandler';

const PORT = process.env.PORT || 8080;

async function startServer() {
  try {
    // Initialize database and cache connections
    await connectToDatabase();
    await connectToRedis();

    // Run database migrations
    await runMigrations();

    const app = express();
    const server = createServer(app);

    // Middleware
    app.use(helmet());
    app.use(cors());
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true }));

    // Health check
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // API routes
    app.use('/events', eventsRouter);
    app.use('/incidents', incidentsRouter);

    // Error handling
    app.use(errorHandler);

    // 404 handler
    app.use('*', (req, res) => {
      res.status(404).json({ error: 'Route not found' });
    });

    server.listen(PORT, () => {
      logger.info(`🚀 Watchtower Lite API server running on port ${PORT}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();