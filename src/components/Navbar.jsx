import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, PlusCircle, LogOut, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav} className="glass-panel">
      <div style={styles.container} className="container">
        <Link to="/" style={styles.logo}>
          <Calendar color="var(--primary)" size={28} />
          <span className="text-gradient-primary">EventVerse</span>
        </Link>
        
        <div style={styles.links}>
          <span style={styles.userInfo}>
            {user.role === 'admin' && <Shield size={16} color="var(--warning)" />}
            {user.name} ({user.role})
          </span>
          <Link to="/" style={styles.link}>Dashboard</Link>
          {(user.role === 'admin' || user.role === 'faculty' || user.role === 'student') && (
            <Link to="/create-event" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              <PlusCircle size={18} /> New Event
            </Link>
          )}
          <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '70px',
    display: 'flex',
    alignItems: 'center',
    zIndex: 100,
    borderRadius: 0,
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.5rem',
    fontWeight: '800',
    fontFamily: 'var(--font-heading)'
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: 'var(--text-main)',
    fontWeight: '500',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'var(--text-muted)',
    fontSize: '0.875rem',
    background: 'rgba(0,0,0,0.2)',
    padding: '0.25rem 0.75rem',
    borderRadius: '99px'
  }
};

export default Navbar;
