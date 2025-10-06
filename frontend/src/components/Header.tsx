import React from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="container">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={28} />
            Watchtower Lite
          </h1>
        </Link>
      </div>
    </header>
  );
};

export default Header;