import React, { useState } from 'react';
import { Bot, Send, User, HelpCircle, CheckCircle } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const AIChatbot = ({ event, user, canEdit }) => {
  const { updateEvent } = useEvents();
  const chatKey = `chat_${event.id}_${user.email}`;
  
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(chatKey);
    return saved ? JSON.parse(saved) : [
      { sender: 'ai', text: `Hi ${user.name.split(' ')[0]}! I'm the AI assistant for "${event.title}". How can I help you?` }
    ];
  });
  
  const [input, setInput] = useState('');
  const [showPending, setShowPending] = useState(false);
  const [answerInputs, setAnswerInputs] = useState({});

  const knowledgeBase = event.knowledgeBase || {};
  const unansweredQuestions = event.unansweredQuestions || [];
  const answeredQuestions = event.answeredQuestions || [];

  // Persist chat to local storage
  React.useEffect(() => {
    localStorage.setItem(chatKey, JSON.stringify(messages));
  }, [messages, chatKey]);

  // Listen for coordinator answers arriving via Firebase
  React.useEffect(() => {
    if (!canEdit && answeredQuestions.length > 0) {
      setMessages(prev => {
        let incomingMsgs = [];
        answeredQuestions.forEach(aq => {
          if (aq.email === user.email) {
            const alreadyInChat = prev.some(m => m.answeredId === aq.id);
            if (!alreadyInChat) {
              incomingMsgs.push({
                sender: 'ai',
                text: `A coordinator just answered your previous question ("${aq.query}"): ${aq.answer}`,
                answeredId: aq.id
              });
            }
          }
        });
        
        if (incomingMsgs.length > 0) {
          return [...prev, ...incomingMsgs];
        }
        return prev;
      });
    }
  }, [answeredQuestions, user.email, canEdit]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const currentInput = input;

    // Simulate typing
    setMessages(prev => [...prev, { sender: 'ai', text: '...', isTyping: true }]);

    try {
      const prompt = `
You are an AI assistant for a college event named "${event.title}".
Event Description: ${event.description || 'N/A'}
Event Target Year: ${event.targetYear || 'All'}
Event Target Branch: ${event.targetBranch || 'All'}
Event Target Section: ${event.targetSection || 'All'}
Event Start Time: ${event.startTime ? new Date(event.startTime).toLocaleString() : 'TBA'}
Event End Time: ${event.endTime ? new Date(event.endTime).toLocaleString() : 'TBA'}

The coordinators have provided the following knowledge base (past questions and official answers):
${JSON.stringify(knowledgeBase)}

The user asks: "${currentInput}"

Instructions:
1. Answer the user's question politely and concisely based ONLY on the provided event details and the knowledge base.
2. If the user asks something you DO NOT know based on the provided text, or asks a specific administrative question not covered here, reply EXACTLY with the word "NEEDS_COORDINATOR" and nothing else.
      `;
      
      const result = await model.generateContent(prompt);
      const responseText = result.response.text().trim();

      setMessages(prev => {
        const newMsgs = [...prev];
        if (newMsgs[newMsgs.length - 1].isTyping) newMsgs.pop();
        
        if (responseText === "NEEDS_COORDINATOR" || responseText.includes("NEEDS_COORDINATOR")) {
          newMsgs.push({
            sender: 'ai',
            text: "I'm not sure about that. Let me flag this for a co-ordinator to answer.",
            needsCoordinator: true,
            originalQuery: currentInput
          });
        } else {
          newMsgs.push({
            sender: 'ai',
            text: responseText,
            needsCoordinator: false
          });
        }
        return newMsgs;
      });
    } catch (error) {
      console.error(error);
      setMessages(prev => {
        const newMsgs = [...prev];
        if (newMsgs[newMsgs.length - 1].isTyping) newMsgs.pop();
        newMsgs.push({
          sender: 'ai',
          text: "Sorry, I'm having trouble connecting to my brain right now.",
          needsCoordinator: false
        });
        return newMsgs;
      });
    }
  };

  const askCoordinator = (query, msgIndex) => {
    const updatedUnanswered = [...unansweredQuestions, { query, askedBy: user.name, email: user.email, date: new Date().toISOString() }];
    updateEvent(event.id, { unansweredQuestions: updatedUnanswered });
    
    // Update the message so the button disappears
    const newMsgs = [...messages];
    newMsgs[msgIndex].needsCoordinator = false;
    newMsgs[msgIndex].text = "I've forwarded your question to the coordinators. Ask me again later to see if they've taught me the answer!";
    setMessages(newMsgs);
  };

  const submitAnswer = (qObj) => {
    const ans = answerInputs[qObj.query];
    if (!ans || !ans.trim()) return;

    // Update Knowledge base
    const updatedKB = { ...knowledgeBase, [qObj.query.toLowerCase()]: ans };
    // Remove from unanswered
    const updatedUnanswered = unansweredQuestions.filter(q => q.query !== qObj.query);
    
    const newlyAnswered = { query: qObj.query, answer: ans, askedBy: qObj.askedBy, email: qObj.email, id: Date.now() };
    const updatedAnswered = [...answeredQuestions, newlyAnswered];
    
    updateEvent(event.id, { 
      knowledgeBase: updatedKB, 
      unansweredQuestions: updatedUnanswered,
      answeredQuestions: updatedAnswered
    });

    setAnswerInputs(prev => ({...prev, [qObj.query]: ''}));
    alert('Answer saved! The AI will now auto-answer this question privately for any student who asks it.');
  };

  if (showPending && canEdit) {
    return (
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle color="var(--warning)" />
            <h3 style={{ margin: 0 }}>Pending Student Questions</h3>
          </div>
          <button onClick={() => setShowPending(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
            Back to Chat
          </button>
        </div>
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {unansweredQuestions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No pending questions!</p>
          ) : (
            unansweredQuestions.map((q, idx) => (
              <div key={idx} style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '8px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Asked by {q.askedBy}</p>
                <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>"{q.query}"</p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ flex: 1 }} 
                    placeholder="Type the answer here to train the AI..."
                    value={answerInputs[q.query] || ''}
                    onChange={(e) => setAnswerInputs({...answerInputs, [q.query]: e.target.value})}
                  />
                  <button onClick={() => submitAnswer(q)} className="btn btn-primary" style={{ padding: '0.5rem' }}>
                    <CheckCircle size={18} /> Save
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bot color="var(--secondary)" />
          <h3 style={{ margin: 0 }}>Event AI Assistant</h3>
        </div>
        {canEdit && (
          <button onClick={() => setShowPending(true)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', background: unansweredQuestions.length > 0 ? 'var(--warning)' : undefined, border: 'none' }}>
            Questions ({unansweredQuestions.length})
          </button>
        )}
      </div>

      <div style={styles.chatArea}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            ...styles.messageWrapper,
            justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
          }}>
            {msg.sender === 'ai' && <div style={styles.avatarAI}><Bot size={16} /></div>}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                ...styles.messageBubble,
                background: msg.sender === 'user' ? 'var(--primary)' : 'var(--bg-input)',
                color: 'white',
                borderBottomRightRadius: msg.sender === 'user' ? 0 : '12px',
                borderBottomLeftRadius: msg.sender === 'ai' ? 0 : '12px',
              }}>
                {msg.text}
              </div>
              {msg.needsCoordinator && (
                <button 
                  onClick={() => askCoordinator(msg.originalQuery, i)} 
                  className="badge" 
                  style={{ marginTop: '0.5rem', background: 'var(--warning)', color: 'white', cursor: 'pointer', border: 'none' }}
                >
                  Forward to Coordinator
                </button>
              )}
            </div>
            {msg.sender === 'user' && <div style={styles.avatarUser}><User size={16} /></div>}
          </div>
        ))}
      </div>

      <div style={styles.inputArea}>
        <input 
          type="text" 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && handleSend()}
          placeholder="Ask me anything about the event..."
          style={styles.input}
        />
        <button onClick={handleSend} style={styles.sendBtn}>
          <Send size={20} color="white" />
        </button>
      </div>
    </div>
  );
};

const styles = {
  header: {
    padding: '1.25rem',
    borderBottom: '1px solid var(--glass-border)',
    background: 'rgba(0,0,0,0.2)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatArea: {
    flex: 1,
    padding: '1.5rem',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '0.5rem',
  },
  messageBubble: {
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    maxWidth: '80%',
    lineHeight: '1.4',
    fontSize: '0.95rem',
  },
  avatarAI: {
    width: '28px', height: '28px', borderRadius: '50%', background: 'var(--secondary)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0
  },
  avatarUser: {
    width: '28px', height: '28px', borderRadius: '50%', background: 'var(--primary)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0
  },
  inputArea: {
    padding: '1rem',
    borderTop: '1px solid var(--glass-border)',
    display: 'flex',
    gap: '0.5rem',
    background: 'rgba(0,0,0,0.1)',
  },
  input: {
    flex: 1,
    background: 'var(--bg-input)',
    border: '1px solid var(--glass-border)',
    padding: '0.75rem 1rem',
    borderRadius: '99px',
    color: 'white',
    outline: 'none',
  },
  sendBtn: {
    width: '45px', height: '45px',
    borderRadius: '50%',
    background: 'var(--primary)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: 'none', cursor: 'pointer', transition: 'transform 0.2s', flexShrink: 0
  }
};

export default AIChatbot;
