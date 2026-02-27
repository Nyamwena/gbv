import React, { useState } from 'react';
import './App.css';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [chatKey, setChatKey] = useState(0);

  const handleNavigateToChat = (resetChat = false) => {
    if (resetChat) {
      setChatKey(prev => prev + 1); // Force new instance
    }
    setCurrentPage('chat');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={(page) => {
          if (page === 'chat') {
            handleNavigateToChat(false);
          } else {
            setCurrentPage(page);
          }
        }} />;
      case 'chat':
        return <ChatPage key={chatKey} onNavigate={setCurrentPage} />;
      case 'admin-login':
        return (
          <AdminLogin
            onNavigate={setCurrentPage}
            onLogin={(userData) => {
              setIsAuthenticated(true);
              setUser(userData);
              setCurrentPage('admin-dashboard');
            }}
          />
        );
      case 'admin-dashboard':
        return isAuthenticated ? (
          <AdminDashboard
            user={user}
            onLogout={() => {
              setIsAuthenticated(false);
              setUser(null);
              setCurrentPage('home');
            }}
            onNavigate={setCurrentPage}
          />
        ) : (
          <AdminLogin onNavigate={setCurrentPage} onLogin={(userData) => {
            setIsAuthenticated(true);
            setUser(userData);
            setCurrentPage('admin-dashboard');
          }} />
        );
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

export default App;
