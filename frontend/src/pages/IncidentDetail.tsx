import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

const IncidentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // TODO: Implement incident detail page functionality
  // This shows detailed information about a specific incident
  //
  // Requirements:
  // 1. Fetch incident details from GET /incidents/:id API endpoint
  // 2. Display incident information (status, severity, service, etc.)
  // 3. Show event timeline in chronological order
  // 4. Implement manual resolution button for open incidents
  // 5. Add AI summary generation (optional)
  // 6. Handle loading and error states
  // 7. Navigate back to incident list
  //
  // Hints:
  // - Use useQuery with ['incident', id] as queryKey
  // - Use useMutation for resolve and summary actions
  // - Invalidate queries after successful resolution
  // - Use SeverityBadge and StatusBadge components
  // - Format dates with date-fns library

  return (
    <div>
      <div style={{ padding: '2rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#007bff', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <ArrowLeft size={16} />
          Back to Incidents
        </Link>

        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <AlertTriangle size={48} style={{ color: '#6c757d', marginBottom: '1rem' }} />
          <h2 style={{ color: '#6c757d', margin: '0 0 1rem 0' }}>TODO: Implement Incident Detail View</h2>

          <div style={{ backgroundColor: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', textAlign: 'left', maxWidth: '700px', margin: '0 auto' }}>
            <h3 style={{ marginTop: 0 }}>Implementation Requirements:</h3>

            <h4>Data Fetching:</h4>
            <ul style={{ lineHeight: '1.6' }}>
              <li>✅ <strong>Incident Details:</strong> Fetch from incidentsApi.getIncident(id)</li>
              <li>✅ <strong>URL Parameter:</strong> Get incident ID from useParams</li>
              <li>✅ <strong>Error Handling:</strong> Handle 404 and other errors</li>
            </ul>

            <h4>UI Components:</h4>
            <ul style={{ lineHeight: '1.6' }}>
              <li>✅ <strong>Incident Overview:</strong> Title, status, severity, service</li>
              <li>✅ <strong>Metadata:</strong> Event count, duration, timestamps</li>
              <li>✅ <strong>Event Timeline:</strong> Chronological list of events</li>
              <li>✅ <strong>Resolution Button:</strong> For open incidents only</li>
              <li>✅ <strong>AI Summary:</strong> Optional summary generation</li>
            </ul>

            <h4>Actions:</h4>
            <ul style={{ lineHeight: '1.6' }}>
              <li>✅ <strong>Manual Resolution:</strong> Use incidentsApi.resolveIncident(id)</li>
              <li>✅ <strong>Generate Summary:</strong> Use incidentsApi.generateSummary(id)</li>
              <li>✅ <strong>Query Invalidation:</strong> Refresh data after actions</li>
            </ul>

            <pre style={{ backgroundColor: '#e9ecef', padding: '1rem', borderRadius: '4px', fontSize: '0.9rem', marginTop: '1rem' }}>
{`// Example data fetching
const { data: incidentData, isLoading, error } = useQuery({
  queryKey: ['incident', id],
  queryFn: () => incidentsApi.getIncident(id!),
  enabled: !!id
});

// Example mutation for resolution
const resolveMutation = useMutation({
  mutationFn: () => incidentsApi.resolveIncident(id!),
  onSuccess: () => {
    queryClient.invalidateQueries(['incident', id]);
    queryClient.invalidateQueries(['incidents']);
  }
});`}
            </pre>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <p style={{ color: '#666' }}>
              <strong>Current Incident ID:</strong> {id || 'Not provided'}
            </p>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Start with the data fetching, then build the UI components step by step.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetail;