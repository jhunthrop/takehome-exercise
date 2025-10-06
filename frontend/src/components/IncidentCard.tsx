import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { IncidentSummary } from '../types';
import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';
import { Clock, Hash, Server } from 'lucide-react';

interface IncidentCardProps {
  incident: IncidentSummary;
}

const IncidentCard: React.FC<IncidentCardProps> = ({ incident }) => {
  const formatDuration = (minutes?: number): string => {
    if (!minutes) return 'Ongoing';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <SeverityBadge severity={incident.severity} size="sm" />
            <StatusBadge status={incident.status} size="sm" />
          </div>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: '600' }}>
            <Link
              to={`/incidents/${incident.id}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {incident.title}
            </Link>
          </h3>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem', color: '#666' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Server size={16} />
          <span>{incident.service}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Hash size={16} />
          <span>{incident.eventCount} events</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={16} />
          <span>
            {incident.status === 'resolved'
              ? `Duration: ${formatDuration(incident.duration)}`
              : `Last event: ${formatDistanceToNow(new Date(incident.lastEventAt))} ago`
            }
          </span>
        </div>
      </div>

      <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#888' }}>
        Correlation Key: {incident.correlationKey}
      </div>
    </div>
  );
};

export default IncidentCard;