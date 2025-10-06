import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const IncidentList: React.FC = () => {
  // TODO: Implement incident list functionality
  // This is the main dashboard view that candidates need to complete
  //
  // Requirements:
  // 1. Fetch incidents from GET /incidents API endpoint
  // 2. Display loading state while fetching
  // 3. Handle error states with retry functionality
  // 4. Auto-refresh every 30 seconds for real-time updates
  // 5. Separate open incidents from resolved incidents
  // 6. Use IncidentCard component for each incident
  // 7. Show empty state when no incidents exist
  //
  // Hints:
  // - Use useQuery from @tanstack/react-query for data fetching
  // - Set refetchInterval: 30000 for auto-refresh
  // - Filter incidents by status for separate sections
  // - Import and use IncidentCard component

  return (
    <div>
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: '#6c757d', marginBottom: '1rem' }} />
        <h2 style={{ color: '#6c757d', margin: '0 0 1rem 0' }}>TODO: Implement Incident Dashboard</h2>

        <div style={{ backgroundColor: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
          <h3 style={{ marginTop: 0 }}>Implementation Requirements:</h3>
          <ul style={{ lineHeight: '1.6' }}>
            <li>✅ <strong>Data Fetching:</strong> Use incidentsApi.getIncidents() with React Query</li>
            <li>✅ <strong>Real-time Updates:</strong> Auto-refresh every 30 seconds</li>
            <li>✅ <strong>Loading States:</strong> Show spinner while loading</li>
            <li>✅ <strong>Error Handling:</strong> Display errors with retry button</li>
            <li>✅ <strong>Incident Separation:</strong> Open incidents vs resolved incidents</li>
            <li>✅ <strong>Empty State:</strong> Show message when no incidents</li>
            <li>✅ <strong>Manual Refresh:</strong> Refresh button for manual updates</li>
          </ul>

          <h4>API Integration:</h4>
          <pre style={{ backgroundColor: '#e9ecef', padding: '1rem', borderRadius: '4px', fontSize: '0.9rem' }}>
{`import { useQuery } from '@tanstack/react-query';
import { incidentsApi } from '../api/client';

const { data, isLoading, error, refetch } = useQuery({
  queryKey: ['incidents'],
  queryFn: incidentsApi.getIncidents,
  refetchInterval: 30000
});`}
          </pre>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <p style={{ color: '#666' }}>
            Start by implementing the data fetching logic, then add the UI components.
          </p>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            The IncidentCard component and API client are already implemented for you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IncidentList;