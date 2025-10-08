import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentsApi } from '../api/client';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';
import { ArrowLeft, Clock, Server, Hash, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

const IncidentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [resolutionError, setResolutionError] = useState<string | null>(null);

  const { data: incidentData, isLoading, error } = useQuery({
    queryKey: ['incident', id],
    queryFn: () => incidentsApi.getIncident(id!),
    enabled: !!id,
  });

  const resolveMutation = useMutation({
    mutationFn: () => incidentsApi.resolveIncident(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', id] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      setResolutionError(null);
    },
    onError: (err: any) => {
      setResolutionError(err.response?.data?.error || err.message || 'Failed to resolve incident');
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={48} style={{ color: '#007bff', animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '1rem', color: '#666' }}>Loading incident details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#007bff', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} />
          Back to Incidents
        </Link>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <AlertTriangle size={48} style={{ color: '#dc3545', marginBottom: '1rem' }} />
          <h2 style={{ color: '#dc3545', margin: '0 0 1rem 0' }}>Failed to load incident</h2>
          <p style={{ color: '#666' }}>
            {error instanceof Error ? error.message : 'An unknown error occurred'}
          </p>
        </div>
      </div>
    );
  }

  if (!incidentData?.incident) {
    return (
      <div style={{ padding: '2rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#007bff', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} />
          Back to Incidents
        </Link>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <AlertTriangle size={48} style={{ color: '#6c757d', marginBottom: '1rem' }} />
          <h2 style={{ color: '#6c757d', margin: '0 0 1rem 0' }}>Incident not found</h2>
        </div>
      </div>
    );
  }

  const { incident, events } = incidentData;

  const calculateDuration = () => {
    if (incident.status === 'resolved' && incident.resolvedAt) {
      const durationMs = new Date(incident.resolvedAt).getTime() - new Date(incident.firstEventAt).getTime();
      const minutes = Math.round(durationMs / (1000 * 60));
      if (minutes < 60) return `${minutes}m`;
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
    }
    return `Ongoing (${formatDistanceToNow(new Date(incident.firstEventAt))})`;
  };

  return (
    <div>
      <Link to="/" style={{ textDecoration: 'none', color: '#007bff', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        <ArrowLeft size={16} />
        Back to Incidents
      </Link>

      {/* Incident Overview */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.75rem' }}>{incident.title}</h1>
            <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
              Correlation Key: {incident.correlationKey}
            </p>
          </div>
          {incident.status === 'open' && (
            <button
              onClick={() => resolveMutation.mutate()}
              disabled={resolveMutation.isPending}
              className="btn btn-success"
              style={{ marginLeft: '1rem' }}
            >
              <CheckCircle size={16} />
              {resolveMutation.isPending ? 'Resolving...' : 'Resolve Incident'}
            </button>
          )}
        </div>

        {resolutionError && (
          <div style={{ padding: '0.75rem', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '1rem' }}>
            {resolutionError}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #dee2e6' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', marginBottom: '0.25rem' }}>
              <Server size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Service</span>
            </div>
            <div style={{ fontSize: '1rem' }}>{incident.service}</div>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', marginBottom: '0.25rem' }}>
              <Hash size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Event Count</span>
            </div>
            <div style={{ fontSize: '1rem' }}>{incident.eventCount} events</div>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', marginBottom: '0.25rem' }}>
              <Clock size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Duration</span>
            </div>
            <div style={{ fontSize: '1rem' }}>{calculateDuration()}</div>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #dee2e6', fontSize: '0.9rem', color: '#666' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>First Event:</strong> {format(new Date(incident.firstEventAt), 'MMM d, yyyy h:mm:ss a')}
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Last Event:</strong> {format(new Date(incident.lastEventAt), 'MMM d, yyyy h:mm:ss a')}
          </div>
          {incident.status === 'resolved' && incident.resolvedAt && (
            <div>
              <strong>Resolved:</strong> {format(new Date(incident.resolvedAt), 'MMM d, yyyy h:mm:ss a')}
              {incident.autoResolved && <span style={{ color: '#6c757d', marginLeft: '0.5rem' }}>(Auto-resolved)</span>}
            </div>
          )}
        </div>
      </div>

      {/* Event Timeline */}
      <div className="card">
        <h2 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem' }}>Event Timeline</h2>
        {events.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No events found</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {events.map((event, index) => (
              <div
                key={event.id}
                style={{
                  padding: '1rem',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '4px',
                  borderLeft: `4px solid ${
                    event.severity === 'CRITICAL' ? '#dc3545' :
                    event.severity === 'ERROR' ? '#fd7e14' :
                    event.severity === 'WARN' ? '#ffc107' :
                    '#17a2b8'
                  }`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <SeverityBadge severity={event.severity} size="sm" />
                    <span style={{ fontWeight: '500' }}>{event.title}</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: '#666' }}>
                    {format(new Date(event.timestamp), 'h:mm:ss a')}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#666' }}>
                  {format(new Date(event.timestamp), 'MMM d, yyyy')} · {event.service}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentDetail;
