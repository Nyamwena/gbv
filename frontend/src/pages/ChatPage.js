import React, { useState, useEffect, useRef } from 'react';
import './ChatPage.css';
import apiService from '../services/apiService';

const ChatPage = ({ onNavigate }) => {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationState, setConversationState] = useState({ current: 'WELCOME' });
  const [incidentData, setIncidentData] = useState({});
  const [isComplete, setIsComplete] = useState(false);
  const [showVoucher, setShowVoucher] = useState(false);
  const [isContinuingSession, setIsContinuingSession] = useState(false);
  const [caseStatus, setCaseStatus] = useState(null);
  const [caseSubmitted, setCaseSubmitted] = useState(false);
  const messagesEndRef = useRef(null);
  const hasInitialized = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Prevent double initialization
    if (hasInitialized.current) {
      console.log('⚠️  Already initialized, skipping... (React Strict Mode double mount)');
      return;
    }
    
    console.log('🚀 First initialization');
    hasInitialized.current = true;
    let isMounted = true;
    
    const initializeSession = async () => {
      // Check BOTH localStorage AND sessionStorage for voucher
      const continueVoucher = localStorage.getItem('continueVoucher') || 
                             sessionStorage.getItem('continueVoucher');
      
      console.log('=== INITIALIZATION ===');
      console.log('Voucher from storage:', continueVoucher);
      console.log('Is mounted:', isMounted);
      
      if (continueVoucher && isMounted) {
        // Clear from BOTH storages BEFORE starting
        localStorage.removeItem('continueVoucher');
        sessionStorage.removeItem('continueVoucher');
        console.log('>>> LOADING EXISTING CASE <<<');
        await loadExistingCase(continueVoucher);
      } else if (isMounted) {
        console.log('>>> STARTING NEW SESSION <<<');
        await startNewSession();
      }
    };
    
    initializeSession();
    
    return () => {
      console.log('Component unmounting');
      isMounted = false;
    };
  }, []);

  const loadExistingCase = async (voucher) => {
    console.log('╔════════════════════════════════════════╗');
    console.log('║   LOADING EXISTING CASE                ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('Voucher:', voucher);
    
    try {
      console.log('Calling API...');
      const caseData = await apiService.getPublicCaseDetails(voucher);
      console.log('✓ API Response received');
      console.log('Case data:', caseData);
      console.log('Transcript exists:', !!caseData.transcript);
      console.log('Transcript length:', caseData.transcript?.length);
      
      setSessionId(voucher);
      setIsContinuingSession(true);
      setCaseStatus(caseData.status);
      setIsComplete(false);
      
      // Load all messages from transcript
      let allMessages = [];
      if (caseData.transcript && Array.isArray(caseData.transcript) && caseData.transcript.length > 0) {
        allMessages = [...caseData.transcript];
        console.log('✓ Loaded messages:', allMessages.length);
        console.log('Messages:', allMessages);
      } else {
        console.log('✗ No transcript found or empty');
      }
      
      // Count counselor messages
      const counselorMessageCount = allMessages.filter(m => m.role === 'counselor').length;
      console.log('Counselor messages:', counselorMessageCount);
      
      // Add welcome back message
      const welcomeMsg = {
        role: 'assistant',
        content: `Welcome back! I have your case on file.

📋 Case Voucher: ${voucher}
📊 Status: ${caseData.status}
⚠️  Risk Level: ${caseData.risk_level || 'Being assessed'}

${counselorMessageCount > 0 ? 
  `📬 You have ${counselorMessageCount} new message${counselorMessageCount > 1 ? 's' : ''} from a counsellor. Scroll up to read.\n\n` : ''}How can I help you today?

• Request an update
• Share additional information
• Ask about support services
• Continue your conversation

What would you like to do?`,
        timestamp: new Date().toISOString()
      };
      
      const finalMessages = [...allMessages, welcomeMsg];
      console.log('✓ Final messages array:', finalMessages.length);
      console.log('Setting messages state...');
      setMessages(finalMessages);
      console.log('✓ Messages state set!');
      console.log('╔════════════════════════════════════════╗');
      console.log('║   CASE LOADED SUCCESSFULLY             ║');
      console.log('╚════════════════════════════════════════╝');
      
    } catch (error) {
      console.error('✗ Error loading case:', error);
      alert('Case not found. Please check your voucher number and try again.');
      await startNewSession();
    }
  };

  const startNewSession = async () => {
    console.log('startNewSession called');
    console.log('Current messages length:', messages.length);
    console.log('isContinuingSession:', isContinuingSession);
    
    // Don't start a new session if we're continuing an existing one
    if (isContinuingSession) {
      console.log('⚠️  Already in continuing session, skipping new session');
      return;
    }
    
    // Don't start new session if messages already exist
    if (messages.length > 0) {
      console.log('⚠️  Messages already exist, skipping new session');
      return;
    }
    
    try {
      const response = await apiService.startChatSession();
      console.log('✓ New session created:', response.session_id);
      setSessionId(response.session_id);
      
      const welcomeMsg = {
        role: 'assistant',
        content: `Welcome. You are in a safe, confidential space.

I'm here to listen and support you. Everything you share is anonymous and secure.

Before we begin, I want you to know:
• You are not alone
• What happened is not your fault
• You have the right to support and safety
• You can stop this conversation at any time

Would you like to continue? (yes/no)`,
        timestamp: new Date().toISOString()
      };
      console.log('Setting new session welcome message');
      setMessages([welcomeMsg]);
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMsg = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await apiService.sendChatMessage({
        message: inputMessage,
        session_id: sessionId,
        state: conversationState
      });

      const assistantMsg = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);
      setConversationState({ current: response.next_state });

      // Update incident data
      if (response.data_collected) {
        setIncidentData(prev => ({ ...prev, ...response.data_collected }));
      }

      // If conversation complete, submit case
      if (response.complete || response.assess_risk) {
        await submitCase();
      }

      if (response.complete) {
        setIsComplete(true);
        setShowVoucher(true);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg = {
        role: 'assistant',
        content: 'I apologize, there was an error. Your session data has been preserved. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const submitCase = async () => {
    if (caseSubmitted) {
      return; // Already submitted, don't submit again
    }
    
    try {
      setCaseSubmitted(true);
      await apiService.submitCase({
        session_id: sessionId,
        incident_data: incidentData,
        messages: messages
      });
    } catch (error) {
      console.error('Error submitting case:', error);
      setCaseSubmitted(false); // Reset on error so can retry
    }
  };

  const handleQuickExit = () => {
    if (window.confirm('Are you sure you want to exit? Your session will be saved securely.')) {
      window.location.href = 'https://www.google.com';
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Debug: Log messages on every render
  console.log('🎨 RENDER - Messages count:', messages.length);
  console.log('🎨 RENDER - Messages array:', messages);

  return (
    <div className="chat-page">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <button className="back-button" onClick={() => onNavigate('home')}>
            ← Back
          </button>
          <div className="chat-header-info">
            <h2>Anonymous Support Chat</h2>
            <span className="status-indicator">
              <span className="status-dot"></span>
              Secure & Confidential
            </span>
          </div>
        </div>
        <div className="chat-header-right">
          {sessionId && !showVoucher && (
            <div className="session-id">
              Case ID: <strong>{sessionId}</strong>
            </div>
          )}
          <button className="quick-exit-btn" onClick={handleQuickExit}>
            ⚠️ Quick Exit
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="messages-container">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'assistant' ? '🤝' : 
               msg.role === 'counselor' ? '👨‍⚕️' :
               '👤'}
            </div>
            <div className="message-content">
              {msg.role === 'counselor' && (
                <div className="counselor-badge">
                  Message from {msg.counselor || 'Counsellor'}
                </div>
              )}
              <div className="message-text">{msg.content}</div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="message assistant">
            <div className="message-avatar">🤝</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Voucher Display */}
      {showVoucher && (
        <div className="voucher-banner">
          <div className="voucher-content">
            <h3>🎫 Your Case Voucher Number</h3>
            <div className="voucher-number">{sessionId}</div>
            <p>Save this number to track your case and access follow-up support</p>
          </div>
        </div>
      )}

      {/* Input Area */}
      {!isComplete && (
        <div className="input-area">
          <div className="input-container">
            <textarea
              className="message-input"
              placeholder="Type your message here..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              rows="2"
              disabled={isLoading}
            />
            <button 
              className="send-button"
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
            >
              {isLoading ? '...' : 'Send ➤'}
            </button>
          </div>
          <div className="chat-footer-note">
            <span>🔒 All messages are encrypted and anonymous</span>
          </div>
        </div>
      )}

      {/* Completion Actions */}
      {isComplete && (
        <div className="completion-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('home')}>
            Return to Home
          </button>
          <button className="btn btn-secondary" onClick={() => window.location.reload()}>
            Start New Session
          </button>
        </div>
      )}

      {/* Emergency Banner */}
      <div className="emergency-banner">
        <span>⚠️ In immediate danger? Call:</span>
        <strong>Campus Security: +263-XXX-XXXX</strong>
        <strong>Police: 999</strong>
      </div>
    </div>
  );
};

export default ChatPage;
