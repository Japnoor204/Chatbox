import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState(null);
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [showUsernameModal, setShowUsernameModal] = useState(true);
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('newMessage', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('messageHistory', (history) => {
      setMessages(history);
    });

    newSocket.on('currentUsers', (currentUsers) => {
      setUsers(currentUsers);
    });

    newSocket.on('userJoined', (user) => {
      setUsers(prev => [...prev.filter(u => u.id !== user.id), user]);
    });

    newSocket.on('userLeft', (user) => {
      setUsers(prev => prev.filter(u => u.id !== user.id));
    });

    newSocket.on('userTyping', (data) => {
      setTypingUsers(prev => {
        if (data.isTyping) {
          return [...prev.filter(u => u !== data.username), data.username];
        } else {
          return prev.filter(u => u !== data.username);
        }
      });
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleJoin = () => {
    if (username.trim()) {
      socket.emit('join', { username: username.trim() });
      setShowUsernameModal(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && socket) {
      socket.emit('sendMessage', { text: message.trim() });
      setMessage('');
      handleStopTyping();
    }
  };

  const handleTyping = () => {
    if (socket && !isTyping) {
      setIsTyping(true);
      socket.emit('typing', true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 1000);
  };

  const handleStopTyping = () => {
    if (socket && isTyping) {
      setIsTyping(false);
      socket.emit('typing', false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (showUsernameModal) {
    return (
      <div className="username-modal">
        <div className="username-modal-content">
          <h2>Welcome to ChatBox</h2>
          <p>Enter your username to start chatting</p>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
            maxLength={20}
          />
          <button onClick={handleJoin} disabled={!username.trim()}>
            Join Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header">
          <h1>ChatBox</h1>
          <div className="connection-status">
            <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></div>
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="chat-main">
          <div className="users-sidebar">
            <h3>Online Users ({users.length})</h3>
            <div className="users-list">
              {users.map(user => (
                <div key={user.id} className="user-item">
                  <div 
                    className="user-avatar" 
                    style={{ backgroundColor: user.color }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-name">{user.username}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="messages-container">
            <div className="messages">
              {messages.map(msg => (
                <div key={msg.id} className="message">
                  <div className="message-header">
                    <span 
                      className="message-username" 
                      style={{ color: msg.color }}
                    >
                      {msg.username}
                    </span>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                  <div className="message-text">{msg.text}</div>
                </div>
              ))}
              {typingUsers.length > 0 && (
                <div className="typing-indicator">
                  <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="message-form" onSubmit={handleSendMessage}>
              <input
                type="text"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  handleTyping();
                }}
                placeholder="Type your message..."
                maxLength={500}
              />
              <button type="submit" disabled={!message.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
