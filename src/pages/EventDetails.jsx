import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { Calendar, Clock, Users, Link as LinkIcon, Edit, MessageSquare, Plus, MapPin } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import AIChatbot from '../components/AIChatbot';

const EventDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { events, updateEvent } = useEvents();
  const navigate = useNavigate();

  const event = events.find(e => e.id === id);
  const [newUpdate, setNewUpdate] = useState('');

  if (!event) return <div style={{ padding: '2rem' }}>Event not found</div>;

  const isAdmin = user.role === 'admin';
  const isCoordinator = event.coordinators?.includes(user.email) || event.createdBy === user.email;
  const canEdit = isAdmin || isCoordinator;

  const handlePostUpdate = () => {
    if (!newUpdate.trim()) return;
    const updateObj = { date: new Date().toISOString(), message: newUpdate };
    updateEvent(event.id, { updates: [...(event.updates || []), updateObj] });
    setNewUpdate('');
  };

  const formatTime = (timeStr) => {
    try {
      return format(parseISO(timeStr), 'MMM d, yyyy • h:mm a');
    } catch {
      return timeStr;
    }
  };

  return (
    <div className="animate-fade-in" style={styles.container}>
      <div className="glass-panel" style={styles.hero}>
        <div style={styles.header}>
          <span className="badge badge-academic">{event.type}</span>
          {canEdit && (
            <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <Edit size={16} /> Edit Event
            </button>
          )}
        </div>
        
        <h1 className="text-gradient-primary" style={{ fontSize: '3rem', margin: '1rem 0' }}>{event.title}</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', maxWidth: '800px', marginBottom: '2rem' }}>
          {event.description}
        </p>

        <div style={styles.metaGrid}>
          <div style={styles.metaItem}>
            <Calendar color="var(--secondary)" size={24} />
            <div>
              <div style={styles.metaLabel}>Start Time</div>
              <div>{formatTime(event.startTime)}</div>
            </div>
          </div>
          <div style={styles.metaItem}>
            <Clock color="var(--secondary)" size={24} />
            <div>
              <div style={styles.metaLabel}>End Time</div>
              <div>{formatTime(event.endTime)}</div>
            </div>
          </div>
          <div style={styles.metaItem}>
            <MapPin color="var(--secondary)" size={24} />
            <div>
              <div style={styles.metaLabel}>Venue</div>
              <div>{event.venue || 'TBA'}</div>
            </div>
          </div>
          <div style={styles.metaItem}>
            <Users color="var(--secondary)" size={24} />
            <div>
              <div style={styles.metaLabel}>Eligible Students</div>
              <div>Year: {event.targetYear} | Branch: {event.targetBranch} | Sec: {event.targetSection}</div>
            </div>
          </div>
        </div>

        {(event.paymentLink || event.extraLink) && (
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            {event.paymentLink && (
              <a href={event.paymentLink} target="_blank" rel="noreferrer" className="btn btn-success">
                Payment Link / QR
              </a>
            )}
            {event.extraLink && (
              <a href={event.extraLink} target="_blank" rel="noreferrer" className="btn btn-secondary">
                <LinkIcon size={18} /> External Link
              </a>
            )}
          </div>
        )}
      </div>

      <div style={styles.twoCol}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Announcements Section */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <MessageSquare color="var(--primary)" /> Announcements
            </h2>
            
            {canEdit && (
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <input 
                  type="text" 
                  value={newUpdate} 
                  onChange={e => setNewUpdate(e.target.value)} 
                  placeholder="Post a new announcement..." 
                  className="input-field" 
                  style={{ flex: 1 }} 
                />
                <button onClick={handlePostUpdate} className="btn btn-primary">Post</button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {event.updates?.length > 0 ? event.updates.map((upd, idx) => (
                <div key={idx} style={styles.updateCard}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    {formatTime(upd.date)}
                  </div>
                  <div>{upd.message}</div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)' }}>No announcements yet.</p>
              )}
            </div>
          </div>

          {/* Coordinators Section */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
             <h2 style={{ marginBottom: '1.5rem' }}>Co-ordinators</h2>
             {event.coordinators?.length > 0 ? (
               <ul style={{ listStyle: 'none', padding: 0 }}>
                 {event.coordinators.map((c, i) => (
                   <li key={i} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--glass-border)' }}>{c}</li>
                 ))}
               </ul>
             ) : (
               <p style={{ color: 'var(--text-muted)' }}>No co-ordinators assigned.</p>
             )}
          </div>
        </div>

        {/* AI Chatbot Section */}
        <div style={{ height: '600px' }}>
          <AIChatbot event={event} user={user} canEdit={canEdit} />
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem 0',
  },
  hero: {
    padding: '3rem',
    marginBottom: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    background: 'rgba(0,0,0,0.2)',
    padding: '1.5rem',
    borderRadius: '12px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  metaLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '0.2rem'
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: '2rem',
  },
  updateCard: {
    background: 'var(--bg-input)',
    padding: '1rem',
    borderRadius: '8px',
    borderLeft: '4px solid var(--primary)',
  }
};

export default EventDetails;
