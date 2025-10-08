import {getDatabase} from "../database/connection";
import {
  Incident,
  IncidentSummary,
  IncidentState,
} from "../types/incidents";
import {IncomingEvent} from "../types/events";
import {logger} from "../utils/logger";
import {v4 as uuidv4} from "uuid";

export class IncidentService {
  async processEvent(event: IncomingEvent): Promise<Incident> {
    const pool = getDatabase();
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const existingResult = await client.query(
        "SELECT * FROM incidents WHERE correlation_key = $1",
        [event.correlationKey]
      );

      let incident: Incident;

      if (existingResult.rows.length > 0) {
        const existing = this.mapRowToIncident(existingResult.rows[0]);
        incident = await this.updateIncidentWithClient(client, existing, event);
      } else {
        incident = await this.createIncidentWithClient(client, event);
      }

      await client.query("COMMIT");
      return incident;
    } catch (error) {
      await client.query("ROLLBACK");
      logger.error("Failed to process event:", error);
      throw error;
    } finally {
      client.release();
    }
  }

  private async createIncidentWithClient(client: any, event: IncomingEvent): Promise<Incident> {
    const id = uuidv4();

    const query = `
      INSERT INTO incidents (
        id, correlation_key, status, severity, title, service,
        first_event_at, last_event_at, event_count
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await client.query(query, [
      id,
      event.correlationKey,
      "open",
      event.severity,
      event.title,
      event.service,
      event.timestamp,
      event.timestamp,
      1,
    ]);

    logger.info(
      `Created new incident ${id} for correlation key: ${event.correlationKey}`
    );

    return this.mapRowToIncident(result.rows[0]);
  }

  private async updateIncidentWithClient(
    client: any,
    incident: Incident,
    event: IncomingEvent
  ): Promise<Incident> {
    const severityOrder = ["INFO", "WARN", "ERROR", "CRITICAL"];
    const shouldEscalate =
      severityOrder.indexOf(event.severity) >
      severityOrder.indexOf(incident.severity);
    const newSeverity = shouldEscalate ? event.severity : incident.severity;
    const newTitle = shouldEscalate ? event.title : incident.title;

    // Reopen resolved incidents if we get new ERROR/CRITICAL events
    const shouldReopen =
      incident.status === "resolved" &&
      (event.severity === "ERROR" || event.severity === "CRITICAL");

    const query = `
      UPDATE incidents
      SET
        severity = $1,
        title = $2,
        last_event_at = $3,
        event_count = event_count + 1,
        status = $4,
        resolved_at = $5,
        auto_resolved = CASE WHEN $6 THEN FALSE ELSE auto_resolved END
      WHERE id = $7
      RETURNING *
    `;

    const result = await client.query(query, [
      newSeverity,
      newTitle,
      event.timestamp,
      shouldReopen ? "open" : incident.status,
      shouldReopen ? null : incident.resolvedAt,
      shouldReopen,
      incident.id,
    ]);

    if (shouldReopen) {
      logger.info(
        `Reopened incident ${incident.id} due to new ${event.severity} event`
      );
    }

    return this.mapRowToIncident(result.rows[0]);
  }

  async getIncidentByCorrelationKey(
    correlationKey: string
  ): Promise<Incident | null> {
    const db = getDatabase();
    const result = await db.query(
      "SELECT * FROM incidents WHERE correlation_key = $1",
      [correlationKey]
    );

    if (!result.rows.length) return null;

    return this.mapRowToIncident(result.rows[0]);
  }

  async getAllIncidents(): Promise<IncidentSummary[]> {
    const db = getDatabase();

    const query = `
      SELECT id, correlation_key, status, severity, title, service, event_count, last_event_at, first_event_at, resolved_at
      FROM incidents
      ORDER BY last_event_at DESC
    `;

    const result = await db.query(query);

    return result.rows.map((row) => {
      const duration = this.calculateDuration(
        row.first_event_at,
        row.resolved_at
      );
      const summary: IncidentSummary = {
        id: row.id,
        correlationKey: row.correlation_key,
        status: row.status,
        severity: row.severity,
        title: row.title,
        service: row.service,
        eventCount: row.event_count,
        lastEventAt: row.last_event_at,
      };
      if (duration !== undefined) {
        summary.duration = duration;
      }
      return summary;
    });
  }

  async getIncidentById(id: string): Promise<Incident | null> {
    const db = getDatabase();
    const result = await db.query("SELECT * FROM incidents WHERE id = $1", [
      id,
    ]);

    return result.rows.length ? this.mapRowToIncident(result.rows[0]) : null;
  }

  async resolveIncident(
    id: string,
    autoResolved: boolean = false
  ): Promise<Incident> {
    const db = getDatabase();

    const incident = await this.getIncidentById(id);

    if (!incident) {
      throw new Error(`Incident not found: ${id}`);
    }

    const state = new IncidentState(incident.status);
    if (!state.canTransitionTo("resolved")) {
      throw new Error(`Cannot resolve incident ${id}: already resolved`);
    }

    const query = `
      UPDATE incidents
      SET status = 'resolved', resolved_at = NOW(), auto_resolved = $1
      WHERE id = $2
      RETURNING *
    `;

    const result = await db.query(query, [autoResolved, id]);

    logger.info(`Incident ${id} resolved (auto: ${autoResolved})`);

    return this.mapRowToIncident(result.rows[0]);
  }

  async autoResolveExpiredIncidents(): Promise<Incident[]> {
    const db = getDatabase();

    // Auto-resolve any incidents that haven't had activity in 5+ minutes
    const query = `
      UPDATE incidents
      SET status = 'resolved', resolved_at = NOW(), auto_resolved = TRUE
      WHERE status = 'open'
        AND last_event_at <= (NOW() - interval '5 minutes')
      RETURNING *
    `;

    const result = await db.query(query);

    const resolvedIncidents = result.rows.map(row => {
      const incident = this.mapRowToIncident(row);
      logger.info(
        `Auto-resolved incident ${incident.id} after 5 minutes of inactivity`
      );
      return incident;
    });

    return resolvedIncidents;
  }

  private mapRowToIncident(row: any): Incident {
    return {
      id: row.id,
      correlationKey: row.correlation_key,
      status: row.status,
      severity: row.severity,
      title: row.title,
      service: row.service,
      firstEventAt: row.first_event_at,
      lastEventAt: row.last_event_at,
      resolvedAt: row.resolved_at || undefined,
      autoResolved: row.auto_resolved,
      eventCount: row.event_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private calculateDuration(
    firstEventAt: Date,
    resolvedAt: Date | null
  ): number | undefined {
    if (!resolvedAt) {
      return undefined;
    }
    const durationMs =
      new Date(resolvedAt).getTime() - new Date(firstEventAt).getTime();
    return Math.round(durationMs / (1000 * 60));
  }
}
