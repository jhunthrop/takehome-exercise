import { EventSeverity } from './events';

export type IncidentStatus = 'open' | 'resolved';

export interface Incident {
  id: string;
  correlationKey: string;
  status: IncidentStatus;
  severity: EventSeverity;
  title: string;
  service: string;
  firstEventAt: Date;
  lastEventAt: Date;
  resolvedAt?: Date;
  autoResolved: boolean;
  eventCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IncidentSummary {
  id: string;
  correlationKey: string;
  status: IncidentStatus;
  severity: EventSeverity;
  title: string;
  service: string;
  eventCount: number;
  duration?: number; // in minutes
  lastEventAt: Date;
}

export interface IncidentStateMachine {
  currentStatus: IncidentStatus;
  canTransitionTo(newStatus: IncidentStatus): boolean;
  getNextValidStates(): IncidentStatus[];
}

// State machine implementation
export class IncidentState implements IncidentStateMachine {
  constructor(public currentStatus: IncidentStatus) {}

  canTransitionTo(newStatus: IncidentStatus): boolean {
    const validTransitions: Record<IncidentStatus, IncidentStatus[]> = {
      'open': ['resolved'],
      'resolved': [] // Cannot transition from resolved
    };

    return validTransitions[this.currentStatus].includes(newStatus);
  }

  getNextValidStates(): IncidentStatus[] {
    const validTransitions: Record<IncidentStatus, IncidentStatus[]> = {
      'open': ['resolved'],
      'resolved': []
    };

    return validTransitions[this.currentStatus];
  }
}

// Auto-resolution configuration
export const AUTO_RESOLVE_WINDOW_MINUTES = 5;

export function shouldAutoResolve(lastEventAt: Date): boolean {
  const now = new Date();
  const timeDiffMinutes = (now.getTime() - lastEventAt.getTime()) / (1000 * 60);
  return timeDiffMinutes >= AUTO_RESOLVE_WINDOW_MINUTES;
}