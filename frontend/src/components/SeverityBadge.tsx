import React from 'react';
import { EventSeverity } from '../types';

interface SeverityBadgeProps {
  severity: EventSeverity;
  size?: 'sm' | 'md';
}

const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, size = 'md' }) => {
  const getSeverityColor = (severity: EventSeverity): string => {
    switch (severity) {
      case 'CRITICAL':
        return '#dc3545'; // Red
      case 'ERROR':
        return '#fd7e14'; // Orange
      case 'WARN':
        return '#ffc107'; // Yellow
      case 'INFO':
        return '#17a2b8'; // Blue
      default:
        return '#6c757d'; // Gray
    }
  };

  const getTextColor = (severity: EventSeverity): string => {
    return severity === 'WARN' ? '#000' : '#fff';
  };

  const badgeStyle: React.CSSProperties = {
    backgroundColor: getSeverityColor(severity),
    color: getTextColor(severity),
    padding: size === 'sm' ? '0.25rem 0.5rem' : '0.375rem 0.75rem',
    borderRadius: '0.375rem',
    fontSize: size === 'sm' ? '0.75rem' : '0.875rem',
    fontWeight: 'bold',
    display: 'inline-block',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
  };

  return (
    <span style={badgeStyle}>
      {severity}
    </span>
  );
};

export default SeverityBadge;