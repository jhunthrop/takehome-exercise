import { Router, Request, Response, NextFunction } from 'express';
import { IncidentService } from '../services/incidentService';
import { EventService } from '../services/eventService';
import { validateIncidentId } from '../middleware/validation';
import { logger } from '../utils/logger';

export const incidentsRouter = Router();

const incidentService = new IncidentService();
const eventService = new EventService();

/**
 * GET /incidents
 * Returns a list of all incidents with summary information
 */
incidentsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const incidents = await incidentService.getAllIncidents();

    return res.status(200).json({
      incidents,
      count: incidents.length
    });

  } catch (error) {
    logger.error('Failed to get incidents:', error);
    return next(error);
  }
});

/**
 * GET /incidents/:id
 * Returns detailed information about a specific incident
 */
incidentsRouter.get('/:id', validateIncidentId, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Incident ID is required' });
    }

    const incident = await incidentService.getIncidentById(id);

    if (!incident) {
      return res.status(404).json({ error: `Incident not found: ${id}` });
    }

    const events = await eventService.getEventsByCorrelationKey(incident.correlationKey);

    return res.status(200).json({
      incident,
      events,
      eventCount: events.length
    });

  } catch (error) {
    logger.error('Failed to get incident details:', error);
    return next(error);
  }
});

/**
 * POST /incidents/:id/resolve
 * Manually resolves an incident
 */
incidentsRouter.post('/:id/resolve', validateIncidentId, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Incident ID is required' });
    }

    const incident = await incidentService.resolveIncident(id, false);

    return res.status(200).json({
      message: 'Incident resolved successfully',
      incident
    });

  } catch (error: any) {
    logger.error('Failed to resolve incident:', error);

    // Handle specific error cases
    if (error.message?.includes('not found')) {
      return res.status(404).json({ error: error.message });
    }
    if (error.message?.includes('Cannot resolve')) {
      return res.status(400).json({ error: error.message });
    }

    return next(error);
  }
});

/**
 * POST /incidents/:id/summarize
 * Generates an AI summary of the incident (stubbed implementation)
 */
incidentsRouter.post('/:id/summarize', validateIncidentId, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Incident ID is required' });
    }

    const incident = await incidentService.getIncidentById(id);

    if (!incident) {
      return res.status(404).json({ error: `Incident not found: ${id}` });
    }

    const events = await eventService.getEventsByCorrelationKey(incident.correlationKey);

    const summary = generateHeuristicSummary(incident, events);

    return res.status(200).json({
      incidentId: id,
      summary,
      generatedAt: new Date().toISOString(),
      method: 'heuristic'
    });

  } catch (error) {
    logger.error('Failed to generate incident summary:', error);
    return next(error);
  }
});

/**
 * Heuristic summary generation (stub for AI service)
 */
function generateHeuristicSummary(incident: any, events: any[]) {
  const errorCount = events.filter(e => e.severity === 'ERROR' || e.severity === 'CRITICAL').length;
  const duration = incident.resolvedAt
    ? Math.round((new Date(incident.resolvedAt).getTime() - new Date(incident.firstEventAt).getTime()) / (1000 * 60))
    : Math.round((new Date().getTime() - new Date(incident.firstEventAt).getTime()) / (1000 * 60));

  let summary = `Incident affecting ${incident.service}: ${incident.title}. `;

  if (errorCount > 0) {
    summary += `Experienced ${errorCount} error/critical events out of ${events.length} total events. `;
  }

  summary += `Duration: ${duration} minutes. `;

  if (incident.status === 'resolved') {
    summary += incident.autoResolved
      ? 'Auto-resolved after 5 minutes of inactivity.'
      : 'Manually resolved.';
  } else {
    summary += 'Currently ongoing.';
  }

  // Simple pattern analysis
  const uniqueTitles = [...new Set(events.map(e => e.title))];
  if (uniqueTitles.length > 1) {
    summary += ` Multiple issues detected: ${uniqueTitles.slice(0, 3).join(', ')}${uniqueTitles.length > 3 ? '...' : ''}.`;
  }

  return summary;
}