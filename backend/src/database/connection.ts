import { Pool } from 'pg';
import { logger } from '../utils/logger';

let pool: Pool;

export async function connectToDatabase(): Promise<Pool> {
  if (pool) {
    return pool;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  pool = new Pool({
    connectionString,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  try {
    await pool.query('SELECT NOW()');
    logger.info('✅ Connected to PostgreSQL database');
    return pool;
  } catch (error) {
    logger.error('❌ Failed to connect to database:', error);
    throw error;
  }
}

export function getDatabase(): Pool {
  if (!pool) {
    throw new Error('Database not connected. Call connectToDatabase() first.');
  }
  return pool;
}

export async function closeDatabaseConnection(): Promise<void> {
  if (pool) {
    await pool.end();
    logger.info('Database connection closed');
  }
}