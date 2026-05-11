import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, CheckCircle, XCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';

const EventCard = ({ event }) => {
  const { user } = useAuth();
  const { approveEvent, rejectEvent, checkCollisions } = useEvents();

  const isPending = event.status === 'pending';
  const isAdmin = user.role === 'admin';
  const isCoordinator = event.coordinators?.includes(user.email);

  // Check for collisions to flag to the admin
  const collisions = checkCollisions(event);
  const hasCollision = collisions.length > 0;
  const isHighCollision = hasCollision && collisions.some(c => c.severity === 'high');

  const handleApprove = () => {
    if (hasCollision) {
      const message = isHighCollision 
        ? "HIGH COLLISION: This event conflicts with a MANDATORY event. Do you really want to accept?"
        : "Low Collision: This event conflicts with another event at the same time. Do you really want to accept?";
      if (!window.confirm(message)) {
        return;
      }
    }
    approveEvent(event.id);
  };

  const formatTime = (timeStr) => {
    try {
      return format(parseISO(timeStr), 'MMM d, yyyy • h:mm a');
    } catch {
      return timeStr;
    }
  };

  const getBadgeClass = (type) => {
    switch (type) {
      case 'mandatory': return 'badge-mandatory';
      case 'academic': return 'badge-academic';
      default: return 'badge-extra';
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{...styles.card, border: isPending && hasCollision ? `1px solid ${isHighCollision ? 'var(--danger)' : 'var(--warning)'}` : undefined}}>
      <div style={styles.header}>
        <div style={{display: 'flex', gap: '0.5rem', flexWrap: 'wrap'}}>
          <span className={`badge ${getBadgeClass(event.type)}`}>
            {event.type}
          </span>
          {event.status === 'pending' && <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>Pending Approval</span>}
          {event.status === 'rejected' && <span className="badge" style={{ background: 'var(--danger)', color: 'white' }}>Rejected</span>}
          {event.status === 'approved' && <span className="badge" style={{ background: 'var(--success)', color: 'white' }}>Approved</span>}
        </div>
        {isAdmin && isPending && hasCollision && (
          <span className="badge" style={{ background: isHighCollision ? 'var(--danger)' : 'var(--warning)', color: 'white' }}>
            {isHighCollision ? 'High Collision' : 'Collision'}
          </span>
        )}
      </div>
      
      <h3 style={styles.title}>{event.title}</h3>
      <p style={styles.desc}>{event.description?.substring(0, 100)}...</p>
      
      <div style={styles.details}>
        <div style={styles.detailItem}>
          <Calendar size={16} color="var(--secondary)" />
          <span>{formatTime(event.startTime)}</span>
        </div>
        <div style={styles.detailItem}>
          <MapPin size={16} color="var(--secondary)" />
          <span>{event.venue || 'TBA'}</span>
        </div>
        <div style={styles.detailItem}>
          <Users size={16} color="var(--secondary)" />
          <span>Year: {event.targetYear} | Branch: {event.targetBranch}</span>
        </div>
      </div>

      <div style={styles.actions}>
        <Link to={`/event/${event.id}`} className="btn btn-secondary" style={{ flex: 1 }}>
          View Details
        </Link>
        
        {isAdmin && isPending && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handleApprove} className="btn btn-success" style={{ padding: '0.5rem' }}>
              <CheckCircle size={20} />
            </button>
            <button onClick={() => rejectEvent(event.id)} className="btn btn-danger" style={{ padding: '0.5rem' }}>
              <XCircle size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  card: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '1.25rem',
    color: 'var(--text-main)',
  },
  desc: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    flex: 1,
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    background: 'rgba(0,0,0,0.2)',
    padding: '1rem',
    borderRadius: '8px',
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  }
};

export default EventCard;
