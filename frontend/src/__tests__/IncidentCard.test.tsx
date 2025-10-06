import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import IncidentCard from '../components/IncidentCard';
import { IncidentSummary } from '../types';

const mockIncident: IncidentSummary = {
  id: 'test-incident-id',
  correlationKey: 'test-service|region=us-east-1',
  status: 'open',
  severity: 'ERROR',
  title: 'Database connection timeout',
  service: 'test-service',
  eventCount: 5,
  lastEventAt: new Date('2025-10-01T10:05:00Z').toISOString(),
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('IncidentCard', () => {
  it('renders incident information correctly', () => {
    renderWithRouter(<IncidentCard incident={mockIncident} />);

    expect(screen.getByText('Database connection timeout')).toBeInTheDocument();
    expect(screen.getByText('test-service')).toBeInTheDocument();
    expect(screen.getByText('5 events')).toBeInTheDocument();
    expect(screen.getByText('ERROR')).toBeInTheDocument();
    expect(screen.getByText('OPEN')).toBeInTheDocument();
  });

  it('displays correlation key', () => {
    renderWithRouter(<IncidentCard incident={mockIncident} />);

    expect(screen.getByText(/Correlation Key:/)).toBeInTheDocument();
    expect(screen.getByText('test-service|region=us-east-1')).toBeInTheDocument();
  });

  it('shows resolved status for resolved incidents', () => {
    const resolvedIncident: IncidentSummary = {
      ...mockIncident,
      status: 'resolved',
      duration: 45
    };

    renderWithRouter(<IncidentCard incident={resolvedIncident} />);

    expect(screen.getByText('RESOLVED')).toBeInTheDocument();
    expect(screen.getByText(/Duration: 45m/)).toBeInTheDocument();
  });

  it('creates correct link to incident detail page', () => {
    renderWithRouter(<IncidentCard incident={mockIncident} />);

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', `/incidents/${mockIncident.id}`);
  });

  it('handles different severity levels', () => {
    const criticalIncident: IncidentSummary = {
      ...mockIncident,
      severity: 'CRITICAL'
    };

    renderWithRouter(<IncidentCard incident={criticalIncident} />);

    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
  });
});