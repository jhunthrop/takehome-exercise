import React from 'react';
import { IncidentStatus } from '../types';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: IncidentStatus;
  autoResolved?: boolean;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, autoResolved = false, size = 'md' }) => {
  const getStatusConfig = (status: IncidentStatus, autoResolved: boolean) => {
    if (status === 'resolved') {
      return {
        color: '#28a745',
        textColor: '#fff',
        icon: CheckCircle,
        text: autoResolved ? 'AUTO-RESOLVED' : 'RESOLVED'
      };
    }
    return {
      color: '#dc3545',
      textColor: '#fff',
      icon: AlertCircle,
      text: 'OPEN'
    };
  };

  const config = getStatusConfig(status, autoResolved);
  const IconComponent = config.icon;

  const badgeStyle: React.CSSProperties = {
    backgroundColor: config.color,
    color: config.textColor,
    padding: size === 'sm' ? '0.25rem 0.5rem' : '0.375rem 0.75rem',
    borderRadius: '0.375rem',
    fontSize: size === 'sm' ? '0.75rem' : '0.875rem',
    fontWeight: 'bold',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
  };

  return (
    <span style={badgeStyle}>
      <IconComponent size={size === 'sm' ? 12 : 14} />
      {config.text}
    </span>
  );
};

export default StatusBadge;