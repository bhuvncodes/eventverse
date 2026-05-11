import React, { createContext, useState, useContext, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc } from 'firebase/firestore';

const EventContext = createContext();

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    // Listen for real-time updates from Firestore
    const unsubscribe = onSnapshot(collection(db, 'events'), (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(eventsData);
    }, (error) => {
      console.error("Error fetching events:", error);
    });

    return () => unsubscribe();
  }, []);

  const addEvent = async (newEvent) => {
    try {
      await addDoc(collection(db, 'events'), { 
        ...newEvent, 
        knowledgeBase: {}, 
        unansweredQuestions: [] 
      });
    } catch (error) {
      console.error("Error adding event:", error);
      alert("Failed to create event. Please try again.");
    }
  };

  const updateEvent = async (id, updatedData) => {
    try {
      await updateDoc(doc(db, 'events', id), updatedData);
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };

  const approveEvent = (id) => {
    updateEvent(id, { status: 'approved' });
  };

  const rejectEvent = (id) => {
    updateEvent(id, { status: 'rejected' });
  };

  const checkCollisions = (newEvent) => {
    const newStart = new Date(newEvent.startTime);
    const newEnd = new Date(newEvent.endTime);
    
    let collisions = [];

    const hasOverlap = (a, b) => {
      if (!a || !b) return true;
      const strA = a.toString().toLowerCase();
      const strB = b.toString().toLowerCase();
      if (strA === 'all' || strB === 'all') return true;
      const aList = strA.split(',').map(s => s.trim());
      const bList = strB.split(',').map(s => s.trim());
      return aList.some(item => bList.includes(item));
    };
    
    events.forEach(ev => {
      if (ev.status !== 'approved') return;
      if (ev.id === newEvent.id) return; // don't collide with itself if updating
      
      const evStart = new Date(ev.startTime);
      const evEnd = new Date(ev.endTime);
      
      const timeOverlap = (newStart < evEnd && newEnd > evStart);
      
      const targetOverlap = hasOverlap(ev.targetYear, newEvent.targetYear) &&
                            hasOverlap(ev.targetBranch, newEvent.targetBranch) &&
                            hasOverlap(ev.targetSection, newEvent.targetSection);
                            
      const venueOverlap = ev.venue && newEvent.venue && ev.venue.trim().toLowerCase() === newEvent.venue.trim().toLowerCase();
      
      if (timeOverlap && (targetOverlap || venueOverlap)) {
        collisions.push({
          event: ev,
          severity: ev.type === 'mandatory' ? 'high' : 'low'
        });
      }
    });
    
    return collisions;
  };

  return (
    <EventContext.Provider value={{ events, addEvent, updateEvent, approveEvent, rejectEvent, checkCollisions }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => useContext(EventContext);
