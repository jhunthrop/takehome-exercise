import { Router, Request, Response, NextFunction } from 'express';
import { EventService } from '../services/eventService';
import { IncidentService } from '../services/incidentService';
import { validateEventBatch } from '../middleware/validation';
import { logger } from '../utils/logger';
import { IncomingEvent } from '../types/events';

export const eventsRouter = Router();

const eventService = new EventService();
const incidentService = new IncidentService();

/**
 * POST /events/batch
 * Ingests a batch of operational events and processes them for incident creation/updates
 */
eventsRouter.post('/batch', validateEventBatch, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events: IncomingEvent[] = req.body;

    logger.info(`Processing batch of ${events.length} events`);

    const storedEvents = await eventService.storeEventBatch(events);
    logger.info(`Stored ${storedEvents.length} events`);

    // Process events into incidents
    let incidentsProcessed = 0;
    for (const event of events) {
      try {
        await incidentService.processEvent(event);
        incidentsProcessed++;
      } catch (error) {
        logger.error(`Failed to process event for incident:`, error);
        // keep going if one fails
      }
    }

    // Check for any incidents that should auto-resolve
    const autoResolvedIncidents = await incidentService.autoResolveExpiredIncidents();
    logger.info(`Auto-resolved ${autoResolvedIncidents.length} incidents`);

    return res.status(200).json({
      message: 'Events processed successfully',
      eventsStored: storedEvents.length,
      incidentsProcessed,
      autoResolvedIncidents: autoResolvedIncidents.length
    });

  } catch (error) {
    logger.error('Failed to process event batch:', error);
    return next(error);
  }
});

/**
 * GET /events/correlation/:key
 * Retrieves all events for a specific correlation key
 */
eventsRouter.get('/correlation/:key', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { key } = req.params;

    if (!key) {
      return res.status(400).json({ error: 'Correlation key is required' });
    }

    const events = await eventService.getEventsByCorrelationKey(key);

    return res.status(200).json({
      correlationKey: key,
      events,
      count: events.length
    });

  } catch (error) {
    logger.error('Failed to get events by correlation key:', error);
    return next(error);
  }
});