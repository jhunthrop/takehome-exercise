import { getDatabase } from './connection';
import { logger } from '../utils/logger';

const migrations = [
  {
    id: '001_initial_schema',
    sql: `
      -- Events table to store all incoming operational events
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        timestamp TIMESTAMPTZ NOT NULL,
        service VARCHAR(255) NOT NULL,
        correlation_key VARCHAR(500) NOT NULL,
        severity VARCHAR(50) NOT NULL CHECK (severity IN ('INFO', 'WARN', 'ERROR', 'CRITICAL')),
        title TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Incidents table to track incident lifecycle
      CREATE TABLE IF NOT EXISTS incidents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        correlation_key VARCHAR(500) NOT NULL UNIQUE,
        status VARCHAR(50) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
        severity VARCHAR(50) NOT NULL CHECK (severity IN ('INFO', 'WARN', 'ERROR', 'CRITICAL')),
        title TEXT NOT NULL,
        service VARCHAR(255) NOT NULL,
        first_event_at TIMESTAMPTZ NOT NULL,
        last_event_at TIMESTAMPTZ NOT NULL,
        resolved_at TIMESTAMPTZ,
        auto_resolved BOOLEAN DEFAULT FALSE,
        event_count INTEGER DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Indexes for performance
      CREATE INDEX IF NOT EXISTS idx_events_correlation_key ON events(correlation_key);
      CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
      CREATE INDEX IF NOT EXISTS idx_events_service ON events(service);
      CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
      CREATE INDEX IF NOT EXISTS idx_incidents_correlation_key ON incidents(correlation_key);
      CREATE INDEX IF NOT EXISTS idx_incidents_service ON incidents(service);
      CREATE INDEX IF NOT EXISTS idx_incidents_last_event_at ON incidents(last_event_at);

      -- Function to update updated_at timestamp
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      -- Trigger to automatically update updated_at
      DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;
      CREATE TRIGGER update_incidents_updated_at
        BEFORE UPDATE ON incidents
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `
  }
];

export async function runMigrations(): Promise<void> {
  const db = getDatabase();

  // Create migrations table if it doesn't exist
  await db.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  for (const migration of migrations) {
    const result = await db.query(
      'SELECT id FROM migrations WHERE id = $1',
      [migration.id]
    );

    if (result.rows.length === 0) {
      logger.info(`Running migration: ${migration.id}`);

      try {
        await db.query('BEGIN');
        await db.query(migration.sql);
        await db.query(
          'INSERT INTO migrations (id) VALUES ($1)',
          [migration.id]
        );
        await db.query('COMMIT');

        logger.info(`✅ Migration ${migration.id} completed`);
      } catch (error) {
        await db.query('ROLLBACK');
        logger.error(`❌ Migration ${migration.id} failed:`, error);
        throw error;
      }
    } else {
      logger.info(`⏭️  Migration ${migration.id} already applied`);
    }
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  (async () => {
    try {
      const { connectToDatabase } = await import('./connection');
      await connectToDatabase();
      await runMigrations();
      logger.info('All migrations completed successfully');
      process.exit(0);
    } catch (error) {
      logger.error('Migration failed:', error);
      process.exit(1);
    }
  })();
}