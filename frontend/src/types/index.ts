export type EventSeverity = 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
export type IncidentStatus = 'open' | 'resolved';

export interface Event {
  id: string;
  timestamp: string;
  service: string;
  correlationKey: string;
  severity: EventSeverity;
  title: string;
  createdAt: string;
}

export interface Incident {
  id: string;
  correlationKey: string;
  status: IncidentStatus;
  severity: EventSeverity;
  title: string;
  service: string;
  firstEventAt: string;
  lastEventAt: string;
  resolvedAt?: string;
  autoResolved: boolean;
  eventCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentSummary {
  id: string;
  correlationKey: string;
  status: IncidentStatus;
  severity: EventSeverity;
  title: string;
  service: string;
  eventCount: number;
  duration?: number;
  lastEventAt: string;
}

export interface IncidentDetailResponse {
  incident: Incident;
  events: Event[];
  eventCount: number;
}

export interface IncidentListResponse {
  incidents: IncidentSummary[];
  count: number;
}

export interface IncidentSummaryResponse {
  incidentId: string;
  summary: string;
  generatedAt: string;
  method: string;
}