import { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, RefreshCw, CheckCircle2, ChevronRight, ChevronLeft, Map, BookOpen, GraduationCap } from 'lucide-react';

function StudentCoPilot() {
  // Onboarding States
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [name, setName] = useState('');
  const [classLevel, setClassLevel] = useState('10th');
  const [subject, setSubject] = useState('');

  // Chat States
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  
  // Roadmap States
  const [roadmap, setRoadmap] = useState([]);
  const [completedTopics, setCompletedTopics] = useState({}); // { index: boolean }
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(true);

  // Error state
  const [error, setError] = useState(null);

  // Scroll reference for chat
  const chatEndRef = useRef(null);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOnboarded) {
      scrollToBottom();
    }
  }, [messages, isOnboarded]);

  const handleOnboardingSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;

    setIsOnboarded(true);
    // Initialize Chat with Welcome Message
    setMessages([
      {
        role: 'assistant',
        content: `Hey ${name}! I'm your SahAI Co-Pilot 🚀 Tell me — what did you study today? Be specific!`
      }
    ]);
    
    // Fetch Roadmap
    fetchRoadmap();
  };

  const fetchRoadmap = async () => {
    setRoadmapLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/student/roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          classLevel,
          subject,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch roadmap topics');
      }

      const data = await response.json();
      setRoadmap(data.roadmap || []);
      setCompletedTopics({}); // Reset completed topics
    } catch (err) {
      console.error(err);
      // Fallback roadmap in case API key is missing or fails
      setRoadmap([
        "Introduction to " + subject,
        "Core Concepts of " + subject,
        "Advanced Applications",
        "Key Formulas and Definitions",
        "Exam Practice and Revision"
      ]);
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || chatLoading) return;

    const userMessage = { role: 'user', content: inputVal };
    const updatedMessages = [...messages, userMessage];
    
    setMessages(updatedMessages);
    setInputVal('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/student/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          classLevel,
          subject,
          messages: updatedMessages,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from SahAI');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: "Oh no! I had trouble connecting to my brain. Please make sure your Gemini API key is configured correctly in server/.env, or try again!" 
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const toggleTopicCompletion = (index) => {
    setCompletedTopics(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  if (!isOnboarded) {
    return (
      <div className="onboarding-container">
        <div className="card onboarding-card">
          <div className="onboarding-icon">
            <GraduationCap size={32} />
          </div>
          <h2 className="view-title" style={{ fontSize: '24px', marginBottom: '8px' }}>Setup your SahAI Co-Pilot</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            Enter your details so SahAI can customize its questions and roadmap for you.
          </p>

          <form onSubmit={handleOnboardingSubmit} style={{ textAlign: 'left' }}>
            <div className="form-group">
              <label className="form-label">What is your name?</label>
              <input
                type="text"
                className="form-input"
                placeholder="Example: Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Which class are you in?</label>
              <select
                className="form-select"
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
              >
                <option value="6th">6th Standard</option>
                <option value="7th">7th Standard</option>
                <option value="8th">8th Standard</option>
                <option value="9th">9th Standard</option>
                <option value="10th">10th Standard</option>
                <option value="11th">11th Standard</option>
                <option value="12th">12th Standard</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">What subject are you studying today?</label>
              <input
                type="text"
                className="form-input"
                placeholder="Example: Physics, Biology, History, English"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px' }}>
              Let's Begin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      <div className="view-header">
        <h1 className="view-title">SahAI — Your Academic Co-Pilot</h1>
        <p className="view-subtitle">
          Chatting as <strong>{name}</strong> | Class: <strong>{classLevel}</strong> | Subject: <strong>{subject}</strong>
        </p>
      </div>

      {/* Button to toggle roadmap on mobile */}
      <button 
        type="button" 
        className="sidebar-toggle-btn"
        onClick={() => setIsRoadmapOpen(!isRoadmapOpen)}
      >
        <Map size={16} />
        {isRoadmapOpen ? 'Hide Learning Roadmap' : 'Show Learning Roadmap'}
      </button>

      <div className="student-view-container">
        {/* Chat UI Panel */}
        <div className="card chat-panel">
          <h2 className="card-title" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '16px' }}>
            <Bot size={20} style={{ color: 'var(--color-navy)' }} />
            Co-Pilot Chat Room
          </h2>
          
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message-bubble ${msg.role}`}>
                <div className={`avatar ${msg.role === 'assistant' ? 'avatar-assistant' : 'avatar-user'}`}>
                  {msg.role === 'assistant' ? <Bot size={16} /> : <BookOpen size={16} />}
                </div>
                <div className="message-content">
                  {msg.content}
                </div>
              </div>
            ))}
            
            {chatLoading && (
              <div className="message-bubble assistant">
                <div className="avatar avatar-assistant">
                  <Bot size={16} />
                </div>
                <div className="message-content" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RefreshCw size={14} className="spinner" style={{ animation: 'spin 1s linear infinite', border: 'none', width: '14px', height: '14px', marginBottom: 0 }} />
                  <span>SahAI is thinking...</span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="chat-input-form">
            <input
              type="text"
              className="form-input chat-input"
              placeholder="Ask a question or explain what you learned..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={chatLoading}
              required
            />
            <button
              type="submit"
              className="btn btn-primary chat-send-btn"
              disabled={chatLoading || !inputVal.trim()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
        </div>

        {/* Future Wheel Roadmap Panel (Sidebar) */}
        <div className={`roadmap-sidebar ${isRoadmapOpen ? '' : 'collapsed'}`}>
          <div className="card roadmap-card">
            <div className="roadmap-header">
              <span className="roadmap-title">
                <Sparkles size={16} style={{ color: 'var(--color-saffron)', marginRight: '6px', verticalAlign: 'middle' }} />
                Your Learning Roadmap
              </span>
              <button 
                type="button" 
                className="copy-button"
                onClick={fetchRoadmap}
                disabled={roadmapLoading}
                style={{ padding: '4px 8px', fontSize: '10px' }}
                title="Regenerate timeline with AI"
              >
                <RefreshCw size={12} className={roadmapLoading ? 'spinner' : ''} style={roadmapLoading ? { animation: 'spin 1s linear infinite', border: 'none', width: '12px', height: '12px', marginBottom: 0 } : {}} />
                Refresh
              </button>
            </div>

            {roadmapLoading ? (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>
                <div className="spinner" style={{ width: '28px', height: '28px', margin: '0 auto 8px' }}></div>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Generating timeline...</span>
              </div>
            ) : (
              <>
                <div className="timeline">
                  {roadmap.map((topic, idx) => {
                    const isCompleted = !!completedTopics[idx];
                    return (
                      <div 
                        key={idx} 
                        className={`timeline-node ${isCompleted ? 'completed' : 'pending'}`}
                        onClick={() => toggleTopicCompletion(idx)}
                        title="Click to toggle status"
                      >
                        <div className="node-dot">
                          {isCompleted ? (
                            <CheckCircle2 size={12} style={{ color: 'var(--color-green-badge)' }} />
                          ) : (
                            <span className="node-number">{idx + 1}</span>
                          )}
                        </div>
                        <div className="node-content">
                          <div className="node-title">{topic}</div>
                          <div className="node-status">
                            {isCompleted ? 'Completed' : 'Pending Review'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-light)', textAlign: 'center', margin: 0 }}>
                  💡 Tip: Click nodes to mark them completed!
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentCoPilot;
