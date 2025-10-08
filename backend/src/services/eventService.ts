import {getDatabase} from "../database/connection";
import {IncomingEvent, StoredEvent} from "../types/events";
import {logger} from "../utils/logger";

export class EventService {
  async storeEvent(event: IncomingEvent): Promise<StoredEvent> {
    const db = getDatabase();

    const query = `
      INSERT INTO events (timestamp, service, correlation_key, severity, title)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, timestamp, service, correlation_key, severity, title, created_at
    `;

    const result = await db.query(query, [
      event.timestamp,
      event.service,
      event.correlationKey,
      event.severity,
      event.title,
    ]);

    const row = result.rows[0];
    return {
      id: row.id,
      timestamp: row.timestamp,
      service: row.service,
      correlationKey: row.correlation_key,
      severity: row.severity,
      title: row.title,
      createdAt: row.created_at,
    };
  }

  async storeEventBatch(events: IncomingEvent[]): Promise<StoredEvent[]> {
    if (events.length === 0) {
      return [];
    }

    const db = getDatabase();

    // Build bulk insert query - way faster than N individual inserts
    const values: any[] = [];
    const placeholders: string[] = [];

    events.forEach((event, index) => {
      const baseIndex = index * 5;
      placeholders.push(
        `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${
          baseIndex + 4
        }, $${baseIndex + 5})`
      );
      values.push(
        event.timestamp,
        event.service,
        event.correlationKey,
        event.severity,
        event.title
      );
    });

    const query = `
      INSERT INTO events (timestamp, service, correlation_key, severity, title)
      VALUES ${placeholders.join(", ")}
      RETURNING id, timestamp, service, correlation_key, severity, title, created_at
    `;

    const result = await db.query(query, values);

    logger.info(`Stored ${result.rows.length} events in batch`);

    return result.rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      service: row.service,
      correlationKey: row.correlation_key,
      severity: row.severity,
      title: row.title,
      createdAt: row.created_at,
    }));
  }

  async getEventsByCorrelationKey(
    correlationKey: string
  ): Promise<StoredEvent[]> {
    const db = getDatabase();
    const result = await db.query(
      `SELECT * FROM events WHERE correlation_key = $1 ORDER BY timestamp ASC, created_at ASC`,
      [correlationKey]
    );

    return result.rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      service: row.service,
      correlationKey: row.correlation_key,
      severity: row.severity,
      title: row.title,
      createdAt: row.created_at,
    }));
  }
}
