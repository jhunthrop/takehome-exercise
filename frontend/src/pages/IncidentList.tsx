import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { incidentsApi } from '../api/client';
import IncidentCard from '../components/IncidentCard';
import { AlertTriangle, CheckCircle } from 'lucide-react';

const IncidentList: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['incidents'],
    queryFn: incidentsApi.getIncidents,
    refetchInterval: 30000, // Poll every 30s for real-time updates
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <p style={{ color: '#666' }}>Loading incidents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: '#dc3545', marginBottom: '1rem' }} />
        <h2 style={{ color: '#dc3545', margin: '0 0 1rem 0' }}>Failed to load incidents</h2>
        <p style={{ color: '#666' }}>
          {error instanceof Error ? error.message : 'An unknown error occurred'}
        </p>
      </div>
    );
  }

  const incidents = data?.incidents || [];
  const openIncidents = incidents.filter(i => i.status === 'open');
  const resolvedIncidents = incidents.filter(i => i.status === 'resolved');

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem 0' }}>Incident Dashboard</h1>
        <p style={{ margin: 0, color: '#666' }}>
          {openIncidents.length} open · {resolvedIncidents.length} resolved
        </p>
      </div>

      {incidents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <CheckCircle size={48} style={{ color: '#28a745', marginBottom: '1rem' }} />
          <h2 style={{ color: '#666', margin: '0 0 0.5rem 0' }}>No incidents found</h2>
          <p style={{ color: '#888', margin: 0 }}>All systems operational</p>
        </div>
      ) : (
        <>
          {openIncidents.length > 0 && (
            <section style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#dc3545' }}>
                Open Incidents ({openIncidents.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {openIncidents.map(incident => (
                  <IncidentCard key={incident.id} incident={incident} />
                ))}
              </div>
            </section>
          )}

          {resolvedIncidents.length > 0 && (
            <section>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#28a745' }}>
                Resolved Incidents ({resolvedIncidents.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {resolvedIncidents.map(incident => (
                  <IncidentCard key={incident.id} incident={incident} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default IncidentList;
