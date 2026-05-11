import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import EventCard from '../components/EventCard';
import { Search, Filter } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { events } = useEvents();
  const [filter, setFilter] = useState('all'); // all, mandatory, academic, extra

  // Filter logic based on user role
  let displayEvents = events.filter(ev => {
    // If Admin, see everything
    if (user.role === 'admin') return true;

    // Faculty
    if (user.role === 'faculty') {
      if (ev.status === 'approved') return true;
      if (ev.createdBy === user.email || ev.coordinators?.includes(user.email)) return true;
      return false;
    }

    // Student
    if (user.role === 'student') {
      // Students see approved events applicable to them, OR events they co-ordinate, OR events they created
      if (ev.status === 'approved') {
        const hasOverlap = (targetStr, userValue) => {
          if (!targetStr || targetStr.toLowerCase() === 'all') return true;
          return targetStr.split(',').map(s => s.trim().toLowerCase()).includes(userValue.toString().toLowerCase());
        };
        const yearMatch = hasOverlap(ev.targetYear, user.year);
        const branchMatch = hasOverlap(ev.targetBranch, user.branch);
        const sectionMatch = hasOverlap(ev.targetSection, user.section);
        return yearMatch && branchMatch && sectionMatch;
      }
      if (ev.createdBy === user.email || ev.coordinators?.includes(user.email)) return true;
      return false;
    }

    return false;
  });

  // Apply tab filter
  if (filter !== 'all') {
    displayEvents = displayEvents.filter(ev => ev.type === filter);
  }

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <header style={styles.header}>
        <div>
          <h1 className="text-gradient-primary" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            Welcome, {user.name.split(' ')[0]}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Discover and manage your campus events.</p>
        </div>
        
        <div className="glass-panel" style={styles.filterBar}>
          <button className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('all')}>All</button>
          <button className={`btn ${filter === 'mandatory' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('mandatory')}>Mandatory</button>
          <button className={`btn ${filter === 'academic' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('academic')}>Academic</button>
          <button className={`btn ${filter === 'extra-curricular' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('extra-curricular')}>Extra-curricular</button>
        </div>
      </header>

      {displayEvents.length === 0 ? (
        <div style={styles.emptyState} className="glass-panel">
          <h3 style={{ color: 'var(--text-muted)' }}>No events found for the selected filter.</h3>
        </div>
      ) : (
        <div style={styles.grid}>
          {displayEvents.map(ev => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: '2.5rem',
    flexWrap: 'wrap',
    gap: '1.5rem',
  },
  filterBar: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.5rem',
    borderRadius: '12px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  emptyState: {
    padding: '4rem',
    textAlign: 'center',
    borderRadius: '16px',
  }
};

export default Dashboard;
