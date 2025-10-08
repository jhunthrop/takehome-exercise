import { EventService } from '../services/eventService';
import { getDatabase } from '../database/connection';
import { IncomingEvent } from '../types/events';

// Mock the database
jest.mock('../database/connection');
const mockGetDatabase = getDatabase as jest.MockedFunction<typeof getDatabase>;

describe('EventService', () => {
  let eventService: EventService;
  let mockDb: any;

  beforeEach(() => {
    eventService = new EventService();
    mockDb = {
      query: jest.fn()
    };
    mockGetDatabase.mockReturnValue(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('storeEvent', () => {
    it('should store a single event successfully', async () => {
      const mockEvent: IncomingEvent = {
        timestamp: '2025-10-07T12:00:00Z',
        service: 'test-service',
        correlationKey: 'test|key',
        severity: 'ERROR',
        title: 'Test error'
      };

      const mockDbResponse = {
        rows: [{
          id: 1,
          timestamp: '2025-10-07T12:00:00Z',
          service: 'test-service',
          correlation_key: 'test|key',
          severity: 'ERROR',
          title: 'Test error',
          created_at: '2025-10-07T12:00:01Z'
        }]
      };

      mockDb.query.mockResolvedValue(mockDbResponse);

      const result = await eventService.storeEvent(mockEvent);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO events'),
        [
          mockEvent.timestamp,
          mockEvent.service,
          mockEvent.correlationKey,
          mockEvent.severity,
          mockEvent.title
        ]
      );

      expect(result).toEqual({
        id: 1,
        timestamp: '2025-10-07T12:00:00Z',
        service: 'test-service',
        correlationKey: 'test|key',
        severity: 'ERROR',
        title: 'Test error',
        createdAt: '2025-10-07T12:00:01Z'
      });
    });

    it('should handle database errors', async () => {
      const mockEvent: IncomingEvent = {
        timestamp: '2025-10-07T12:00:00Z',
        service: 'test-service',
        correlationKey: 'test|key',
        severity: 'ERROR',
        title: 'Test error'
      };

      mockDb.query.mockRejectedValue(new Error('Database connection failed'));

      await expect(eventService.storeEvent(mockEvent)).rejects.toThrow('Database connection failed');
    });
  });

  describe('storeEventBatch', () => {
    it('should return empty array for empty batch', async () => {
      const result = await eventService.storeEventBatch([]);

      expect(result).toEqual([]);
      expect(mockDb.query).not.toHaveBeenCalled();
    });

    it('should store multiple events in batch', async () => {
      const mockEvents: IncomingEvent[] = [
        {
          timestamp: '2025-10-07T12:00:00Z',
          service: 'service-1',
          correlationKey: 'key-1',
          severity: 'ERROR',
          title: 'Error 1'
        },
        {
          timestamp: '2025-10-07T12:01:00Z',
          service: 'service-2',
          correlationKey: 'key-2',
          severity: 'WARN',
          title: 'Warning 1'
        }
      ];

      const mockDbResponse = {
        rows: [
          {
            id: 1,
            timestamp: '2025-10-07T12:00:00Z',
            service: 'service-1',
            correlation_key: 'key-1',
            severity: 'ERROR',
            title: 'Error 1',
            created_at: '2025-10-07T12:00:01Z'
          },
          {
            id: 2,
            timestamp: '2025-10-07T12:01:00Z',
            service: 'service-2',
            correlation_key: 'key-2',
            severity: 'WARN',
            title: 'Warning 1',
            created_at: '2025-10-07T12:01:01Z'
          }
        ]
      };

      mockDb.query.mockResolvedValue(mockDbResponse);

      const result = await eventService.storeEventBatch(mockEvents);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO events'),
        expect.arrayContaining([
          '2025-10-07T12:00:00Z',
          'service-1',
          'key-1',
          'ERROR',
          'Error 1',
          '2025-10-07T12:01:00Z',
          'service-2',
          'key-2',
          'WARN',
          'Warning 1'
        ])
      );

      expect(result).toHaveLength(2);
      expect(result[0]?.correlationKey).toBe('key-1');
      expect(result[1]?.correlationKey).toBe('key-2');
    });
  });

  describe('getEventsByCorrelationKey', () => {
    it('should retrieve events by correlation key', async () => {
      const mockDbResponse = {
        rows: [
          {
            id: 1,
            timestamp: '2025-10-07T12:00:00Z',
            service: 'test-service',
            correlation_key: 'test|key',
            severity: 'ERROR',
            title: 'First event',
            created_at: '2025-10-07T12:00:01Z'
          },
          {
            id: 2,
            timestamp: '2025-10-07T12:05:00Z',
            service: 'test-service',
            correlation_key: 'test|key',
            severity: 'CRITICAL',
            title: 'Second event',
            created_at: '2025-10-07T12:05:01Z'
          }
        ]
      };

      mockDb.query.mockResolvedValue(mockDbResponse);

      const result = await eventService.getEventsByCorrelationKey('test|key');

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE correlation_key = $1'),
        ['test|key']
      );

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY timestamp ASC'),
        expect.any(Array)
      );

      expect(result).toHaveLength(2);
      expect(result[0]?.correlationKey).toBe('test|key');
      expect(result[1]?.correlationKey).toBe('test|key');
    });
  });
});
