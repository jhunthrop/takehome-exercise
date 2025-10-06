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
    // TODO: Implement incident list endpoint
    // 1. Use IncidentService.getAllIncidents() to fetch all incidents
    // 2. Return incidents ordered by last_event_at DESC
    // 3. Include total count in response
    // This powers the main dashboard view

    return res.status(501).json({ error: 'TODO: Implement incident list endpoint' });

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

    // TODO: Implement incident details endpoint
    // 1. Use IncidentService.getIncidentById() to get incident
    // 2. Return 404 if incident not found
    // 3. Use EventService.getEventsByCorrelationKey() to get related events
    // 4. Return incident + events + event count
    // This powers the incident detail view with event timeline

    return res.status(501).json({ error: 'TODO: Implement incident details endpoint' });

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

    // TODO: Implement manual incident resolution
    // 1. Use IncidentService.resolveIncident(id, false) for manual resolution
    // 2. Handle "not found" errors with 404 response
    // 3. Handle "Cannot resolve" errors with 400 response (invalid state transition)
    // 4. Log the manual resolution
    // 5. Return success message with updated incident

    return res.status(501).json({ error: 'TODO: Implement manual incident resolution' });

  } catch (error) {
    logger.error('Failed to resolve incident:', error);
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

    // TODO: Implement AI summary generation (OPTIONAL)
    // 1. Get incident by ID (return 404 if not found)
    // 2. Get related events by correlation key
    // 3. Use generateHeuristicSummary() helper function below
    // 4. Return summary with metadata
    //
    // This is OPTIONAL - focus on core incident management first!

    return res.status(501).json({ error: 'TODO: Implement AI summary generation (optional)' });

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