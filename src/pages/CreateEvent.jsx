import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { AlertTriangle, Send } from 'lucide-react';

const CreateEvent = () => {
  const { user } = useAuth();
  const { addEvent, checkCollisions } = useEvents();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '', description: '', venue: '',
    targetYear: 'All', targetBranch: 'All', targetSection: 'All',
    startTime: '', endTime: '', 
    type: 'academic', paymentLink: '', extraLink: '', coordinators: ''
  });

  const [collisionWarning, setCollisionWarning] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert coordinators string to array
    const coordsArray = formData.coordinators.split(',').map(e => e.trim()).filter(e => e);
    
    const newEvent = {
      ...formData,
      coordinators: coordsArray,
      createdBy: user.email,
      status: user.role === 'admin' ? 'approved' : 'pending',
      updates: []
    };

    const collisions = checkCollisions(newEvent);
    
    if (collisions.length > 0 && !collisionWarning) {
      const isHigh = collisions.some(c => c.severity === 'high');
      setCollisionWarning({
        message: isHigh 
          ? 'HIGH COLLISION: This event conflicts with a MANDATORY event.'
          : 'Low Collision: This event conflicts with another event at the same time.',
        isHigh
      });
      return; // Stop submission to show warning
    }

    addEvent(newEvent);
    navigate('/');
  };

  const isMandatoryDisabled = user.role === 'student';

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="text-gradient-primary" style={{ marginBottom: '1.5rem', fontSize: '2rem' }}>
        {user.role === 'admin' ? 'Create New Event' : 'Propose New Event'}
      </h1>

      <form onSubmit={handleSubmit} className="glass-panel" style={styles.form}>
        <div className="input-group">
          <label>Event Title</label>
          <input type="text" name="title" className="input-field" onChange={handleChange} required />
        </div>
        
        <div className="input-group">
          <label>Description</label>
          <textarea name="description" className="input-field" rows="4" onChange={handleChange} required />
        </div>

        <div className="input-group">
          <label>Venue</label>
          <input type="text" name="venue" className="input-field" onChange={handleChange} required placeholder="E.g., Main Auditorium" />
        </div>

        <div style={styles.grid3}>
          <div className="input-group">
            <label>Target Year(s) <span style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>(e.g., 1, 2 or All)</span></label>
            <input type="text" name="targetYear" className="input-field" onChange={handleChange} defaultValue="All" required />
          </div>
          <div className="input-group">
            <label>Target Branch(es) <span style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>(e.g., CSE, ECE or All)</span></label>
            <input type="text" name="targetBranch" className="input-field" onChange={handleChange} defaultValue="All" required />
          </div>
          <div className="input-group">
            <label>Target Section(s) <span style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>(e.g., A, B or All)</span></label>
            <input type="text" name="targetSection" className="input-field" onChange={handleChange} defaultValue="All" required />
          </div>
        </div>

        <div style={styles.grid2}>
          <div className="input-group">
            <label>Start Time</label>
            <input type="datetime-local" name="startTime" className="input-field" onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>End Time</label>
            <input type="datetime-local" name="endTime" className="input-field" onChange={handleChange} required />
          </div>
        </div>

        <div className="input-group">
          <label>Event Type</label>
          <select name="type" className="input-field" onChange={handleChange}>
            <option value="academic">Academic</option>
            <option value="extra-curricular">Extra-curricular</option>
            {!isMandatoryDisabled && <option value="mandatory">Mandatory</option>}
          </select>
        </div>

        <div style={styles.grid2}>
          <div className="input-group">
            <label>Payment QR/Link (Optional)</label>
            <input type="text" name="paymentLink" className="input-field" onChange={handleChange} placeholder="UPI Link or URL" />
          </div>
          <div className="input-group">
            <label>Extra Details Link (Optional)</label>
            <input type="url" name="extraLink" className="input-field" onChange={handleChange} placeholder="https://..." />
          </div>
        </div>

        <div className="input-group">
          <label>Co-ordinators (Comma separated emails)</label>
          <input type="text" name="coordinators" className="input-field" onChange={handleChange} placeholder="student1@college.edu, faculty1@college.edu" />
        </div>

        {collisionWarning && (
          <div style={{ ...styles.warning, borderColor: collisionWarning.isHigh ? 'var(--danger)' : 'var(--warning)' }}>
            <AlertTriangle color={collisionWarning.isHigh ? 'var(--danger)' : 'var(--warning)'} size={24} />
            <div>
              <p style={{ fontWeight: 'bold', color: collisionWarning.isHigh ? 'var(--danger)' : 'var(--warning)' }}>
                {collisionWarning.message}
              </p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {user.role === 'admin' ? 'Click submit again to override and force create.' : 'Your request will be flagged for admin review. Click submit again to proceed.'}
              </p>
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          <Send size={18} /> {user.role === 'admin' ? 'Create Event' : 'Submit for Approval'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  form: {
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '1rem',
  },
  warning: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid',
    background: 'rgba(0,0,0,0.3)',
    marginTop: '1rem',
  }
};

export default CreateEvent;
