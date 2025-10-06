export type EventSeverity = 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';

export interface IncomingEvent {
  timestamp: string;
  service: string;
  correlationKey: string;
  severity: EventSeverity;
  title: string;
}

export interface StoredEvent extends IncomingEvent {
  id: string;
  createdAt: Date;
}

export interface EventBatch {
  events: IncomingEvent[];
}

// Validation schemas
export const eventValidationSchema = {
  timestamp: {
    type: 'string',
    required: true,
    pattern: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/
  },
  service: {
    type: 'string',
    required: true,
    minLength: 1,
    maxLength: 255
  },
  correlationKey: {
    type: 'string',
    required: true,
    minLength: 1,
    maxLength: 500
  },
  severity: {
    type: 'string',
    required: true,
    enum: ['INFO', 'WARN', 'ERROR', 'CRITICAL']
  },
  title: {
    type: 'string',
    required: true,
    minLength: 1,
    maxLength: 1000
  }
};