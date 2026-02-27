import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import apiService from '../services/apiService';

const AdminDashboard = ({ user, onLogout, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [statistics, setStatistics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [searchVoucher, setSearchVoucher] = useState('');
  const [counselorMessage, setCounselorMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [stats, alertsData, casesData] = await Promise.all([
        apiService.getStatistics(),
        apiService.getAlerts(),
        apiService.getCases()
      ]);

      setStatistics(stats);
      setAlerts(alertsData);
      setCases(casesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleSearchCase = async () => {
    if (!searchVoucher.trim()) return;

    try {
      const caseData = await apiService.getCaseDetails(searchVoucher);
      setSelectedCase(caseData);
      setActiveTab('case-details');
    } catch (error) {
      alert('Case not found');
    }
  };

  const handleUpdateCaseStatus = async (sessionId, newStatus) => {
    try {
      await apiService.updateCaseStatus(sessionId, newStatus);
      await loadDashboardData();
      alert('Case status updated successfully');
    } catch (error) {
      alert('Error updating case status');
    }
  };

  const handleSendCounselorMessage = async () => {
    if (!counselorMessage.trim() || !selectedCase) return;

    setSendingMessage(true);
    try {
      await apiService.sendCounselorMessage(
        selectedCase.session_id,
        counselorMessage,
        user?.name || 'Counsellor'
      );
      
      // Reload case details
      const updatedCase = await apiService.getCaseDetails(selectedCase.session_id);
      setSelectedCase(updatedCase);
      setCounselorMessage('');
      alert('Message sent successfully. The survivor can see it when they return with their voucher.');
    } catch (error) {
      alert('Error sending message');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      await apiService.exportStatistics();
    } catch (error) {
      alert('Error exporting data. Make sure there is data to export.');
    }
  };

  const getRiskColor = (level) => {
    const colors = {
      'EMERGENCY': '#dc2626',
      'HIGH': '#ea580c',
      'MEDIUM': '#ca8a04',
      'LOW': '#16a34a'
    };
    return colors[level] || '#6b7280';
  };

  const getIncidentTypeLabel = (type) => {
    const labels = {
      'SEXUAL_ASSAULT': 'Sexual Assault',
      'HARASSMENT': 'Harassment',
      'STALKING': 'Stalking',
      'THREATS_VIOLENCE': 'Threats/Violence',
      'INTIMATE_PARTNER_VIOLENCE': 'Intimate Partner Violence',
      'OTHER': 'Other'
    };
    return labels[type] || type;
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">🛡️</span>
            <span className="logo-text">GBV Hotline</span>
          </div>
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span className="nav-icon">📊</span>
            <span>Overview</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'alerts' ? 'active' : ''}`}
            onClick={() => setActiveTab('alerts')}
          >
            <span className="nav-icon">🚨</span>
            <span>Alerts</span>
            {alerts.length > 0 && (
              <span className="badge">{alerts.length}</span>
            )}
          </button>

          <button
            className={`nav-item ${activeTab === 'cases' ? 'active' : ''}`}
            onClick={() => setActiveTab('cases')}
          >
            <span className="nav-icon">📋</span>
            <span>All Cases</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
          >
            <span className="nav-icon">🔍</span>
            <span>Search Case</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'statistics' ? 'active' : ''}`}
            onClick={() => setActiveTab('statistics')}
          >
            <span className="nav-icon">📈</span>
            <span>Statistics</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">
            {activeTab === 'overview' && 'Dashboard Overview'}
            {activeTab === 'alerts' && 'Pending Alerts'}
            {activeTab === 'cases' && 'All Cases'}
            {activeTab === 'search' && 'Search Case'}
            {activeTab === 'statistics' && 'Statistics & Reports'}
            {activeTab === 'case-details' && 'Case Details'}
          </h1>
          <button className="refresh-btn" onClick={loadDashboardData}>
            🔄 Refresh
          </button>
        </div>

        <div className="dashboard-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && statistics && (
            <div className="overview-tab">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#3b82f6' }}>📊</div>
                  <div className="stat-details">
                    <div className="stat-label">Total Cases</div>
                    <div className="stat-value">{statistics.total_cases}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#ef4444' }}>🚨</div>
                  <div className="stat-details">
                    <div className="stat-label">Pending Alerts</div>
                    <div className="stat-value">{statistics.pending_alerts}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#10b981' }}>📅</div>
                  <div className="stat-details">
                    <div className="stat-label">This Week</div>
                    <div className="stat-value">{statistics.recent_cases}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#f59e0b' }}>⚡</div>
                  <div className="stat-details">
                    <div className="stat-label">High Risk</div>
                    <div className="stat-value">
                      {(statistics.risk_distribution?.HIGH || 0) + 
                       (statistics.risk_distribution?.EMERGENCY || 0)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="charts-section">
                <div className="chart-card">
                  <h3>Cases by Risk Level</h3>
                  <div className="risk-chart">
                    {statistics.risk_distribution && Object.entries(statistics.risk_distribution).map(([level, count]) => (
                      <div key={level} className="risk-bar-container">
                        <div className="risk-label">{level}</div>
                        <div className="risk-bar-wrapper">
                          <div 
                            className="risk-bar"
                            style={{
                              width: `${(count / statistics.total_cases) * 100}%`,
                              background: getRiskColor(level)
                            }}
                          >
                            <span className="risk-count">{count}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="chart-card">
                  <h3>Cases by Type</h3>
                  <div className="type-list">
                    {statistics.type_distribution && Object.entries(statistics.type_distribution).map(([type, count]) => (
                      <div key={type} className="type-item">
                        <span className="type-name">{getIncidentTypeLabel(type)}</span>
                        <span className="type-count">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="recent-alerts-section">
                <h3>Recent High Priority Alerts</h3>
                {alerts.slice(0, 5).map(alert => (
                  <div key={alert.id} className="alert-item">
                    <div className="alert-header">
                      <span 
                        className="alert-badge"
                        style={{ background: getRiskColor(alert.risk_level) }}
                      >
                        {alert.risk_level}
                      </span>
                      <span className="alert-type">{getIncidentTypeLabel(alert.incident_type)}</span>
                    </div>
                    <div className="alert-meta">
                      <span>Case: {alert.session_id}</span>
                      <span>{new Date(alert.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alerts Tab */}
          {activeTab === 'alerts' && (
            <div className="alerts-tab">
              {alerts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">✅</div>
                  <h3>No Pending Alerts</h3>
                  <p>All cases have been addressed</p>
                </div>
              ) : (
                <div className="alerts-list">
                  {alerts.map(alert => (
                    <div key={alert.id} className="alert-card">
                      <div className="alert-card-header">
                        <span 
                          className="priority-badge"
                          style={{ background: getRiskColor(alert.risk_level) }}
                        >
                          {alert.risk_level} PRIORITY
                        </span>
                        <span className="alert-date">
                          {new Date(alert.created_at).toLocaleString()}
                        </span>
                      </div>

                      <div className="alert-card-body">
                        <div className="alert-info-row">
                          <strong>Case Voucher:</strong>
                          <span className="voucher-code">{alert.session_id}</span>
                        </div>
                        <div className="alert-info-row">
                          <strong>Incident Type:</strong>
                          <span>{getIncidentTypeLabel(alert.incident_type)}</span>
                        </div>
                        <div className="alert-info-row">
                          <strong>Urgency:</strong>
                          <span className="urgency-badge">{alert.urgency}</span>
                        </div>
                      </div>

                      <div className="alert-card-actions">
                        <button 
                          className="btn btn-primary"
                          onClick={() => {
                            handleSearchCase();
                            setSearchVoucher(alert.session_id);
                          }}
                        >
                          View Case
                        </button>
                        <button 
                          className="btn btn-secondary"
                          onClick={() => handleUpdateCaseStatus(alert.session_id, 'IN_PROGRESS')}
                        >
                          Mark In Progress
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cases Tab */}
          {activeTab === 'cases' && (
            <div className="cases-tab">
              <div className="cases-filters">
                <button className="filter-btn active">All Cases</button>
                <button className="filter-btn">Open</button>
                <button className="filter-btn">In Progress</button>
                <button className="filter-btn">Closed</button>
              </div>

              <div className="cases-table-container">
                <table className="cases-table">
                  <thead>
                    <tr>
                      <th>Case ID</th>
                      <th>Type</th>
                      <th>Risk Level</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases.map(caseItem => (
                      <tr key={caseItem.id}>
                        <td>
                          <code className="case-id">{caseItem.session_id}</code>
                        </td>
                        <td>{getIncidentTypeLabel(caseItem.incident_type)}</td>
                        <td>
                          <span 
                            className="risk-badge"
                            style={{ background: getRiskColor(caseItem.risk_level) }}
                          >
                            {caseItem.risk_level}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge status-${caseItem.status.toLowerCase()}`}>
                            {caseItem.status}
                          </span>
                        </td>
                        <td>{new Date(caseItem.created_at).toLocaleDateString()}</td>
                        <td>
                          <button 
                            className="btn btn-sm btn-view"
                            onClick={async () => {
                              const details = await apiService.getCaseDetails(caseItem.session_id);
                              setSelectedCase(details);
                              setActiveTab('case-details');
                            }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Search Tab */}
          {activeTab === 'search' && (
            <div className="search-tab">
              <div className="search-card">
                <h3>Search Case by Voucher Number</h3>
                <div className="search-form">
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Enter case voucher (e.g., ABCD-1234-EFGH)"
                    value={searchVoucher}
                    onChange={(e) => setSearchVoucher(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={handleSearchCase}>
                    Search
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Case Details Tab */}
          {activeTab === 'case-details' && selectedCase && (
            <div className="case-details-tab">
              <div className="case-details-header">
                <button 
                  className="back-btn"
                  onClick={() => setActiveTab('cases')}
                >
                  ← Back to Cases
                </button>
              </div>

              <div className="case-details-card">
                <div className="case-details-summary">
                  <h2>Case: {selectedCase.session_id}</h2>
                  
                  <div className="details-grid">
                    <div className="detail-item">
                      <strong>Risk Level:</strong>
                      <span 
                        className="risk-badge"
                        style={{ background: getRiskColor(selectedCase.risk_level) }}
                      >
                        {selectedCase.risk_level}
                      </span>
                    </div>

                    <div className="detail-item">
                      <strong>Status:</strong>
                      <select 
                        className="status-select"
                        value={selectedCase.status}
                        onChange={(e) => handleUpdateCaseStatus(selectedCase.session_id, e.target.value)}
                      >
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>

                    <div className="detail-item">
                      <strong>Incident Type:</strong>
                      <span>{getIncidentTypeLabel(selectedCase.incident_type)}</span>
                    </div>

                    <div className="detail-item">
                      <strong>Timeframe:</strong>
                      <span>{selectedCase.timeframe}</span>
                    </div>

                    <div className="detail-item">
                      <strong>Safety Status:</strong>
                      <span>{selectedCase.safety_status}</span>
                    </div>

                    <div className="detail-item">
                      <strong>Reported:</strong>
                      <span>{new Date(selectedCase.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {selectedCase.transcript && (
                  <div className="case-transcript">
                    <h3>Conversation Transcript</h3>
                    <div className="transcript-messages">
                      {selectedCase.transcript.map((msg, idx) => (
                        <div key={idx} className={`transcript-message ${msg.role}`}>
                          <div className="transcript-role">
                            {msg.role === 'assistant' ? '🤝 Chatbot' : 
                             msg.role === 'counselor' ? `👨‍⚕️ ${msg.counselor || 'Counsellor'}` :
                             '👤 Survivor'}
                          </div>
                          <div className="transcript-content">{msg.content}</div>
                          <div className="transcript-time">
                            {new Date(msg.timestamp).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Counselor Response Section */}
                    <div className="counselor-response-section">
                      <h4>Send Message to Survivor</h4>
                      <p className="response-note">
                        The survivor will see this message when they return with their voucher number.
                      </p>
                      <div className="response-input-area">
                        <textarea
                          className="counselor-message-input"
                          placeholder="Type your message here..."
                          value={counselorMessage}
                          onChange={(e) => setCounselorMessage(e.target.value)}
                          rows="4"
                        />
                        <button 
                          className="btn btn-primary"
                          onClick={handleSendCounselorMessage}
                          disabled={sendingMessage || !counselorMessage.trim()}
                        >
                          {sendingMessage ? 'Sending...' : 'Send Message'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Statistics Tab */}
          {activeTab === 'statistics' && statistics && (
            <div className="statistics-tab">
              <div className="stats-summary-cards">
                <div className="summary-card">
                  <h4>Total Reports</h4>
                  <div className="summary-value">{statistics.total_cases}</div>
                  <div className="summary-label">All time</div>
                </div>

                <div className="summary-card">
                  <h4>This Month</h4>
                  <div className="summary-value">{statistics.recent_cases}</div>
                  <div className="summary-label">Last 7 days</div>
                </div>

                <div className="summary-card">
                  <h4>Response Rate</h4>
                  <div className="summary-value">
                    {statistics.pending_alerts > 0 
                      ? Math.round((1 - statistics.pending_alerts / statistics.total_cases) * 100)
                      : 100}%
                  </div>
                  <div className="summary-label">Cases addressed</div>
                </div>
              </div>

              <div className="export-section">
                <button className="btn btn-primary" onClick={handleExportCSV}>
                  📥 Export Statistics (CSV)
                </button>
                <p className="export-note">
                  Export anonymized statistical data for reporting and analysis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
