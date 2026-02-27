const API_BASE_URL = 'http://localhost:5000/api';

const apiService = {
  // Chat endpoints
  startChatSession: async () => {
    const response = await fetch(`${API_BASE_URL}/chat/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  },

  sendChatMessage: async (data) => {
    const response = await fetch(`${API_BASE_URL}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  submitCase: async (data) => {
    const response = await fetch(`${API_BASE_URL}/case/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Admin endpoints
  adminLogin: async (username, password) => {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  getAlerts: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/alerts`);
    return response.json();
  },

  getCases: async (status = null) => {
    const url = status 
      ? `${API_BASE_URL}/admin/cases?status=${status}`
      : `${API_BASE_URL}/admin/cases`;
    const response = await fetch(url);
    return response.json();
  },

  getCaseDetails: async (sessionId) => {
    const response = await fetch(`${API_BASE_URL}/admin/case/${sessionId}`);
    return response.json();
  },

  // Public case details for users with voucher
  getPublicCaseDetails: async (sessionId) => {
    const response = await fetch(`${API_BASE_URL}/case/${sessionId}/details`);
    if (!response.ok) {
      throw new Error('Case not found');
    }
    return response.json();
  },

  updateCaseStatus: async (sessionId, status) => {
    const response = await fetch(`${API_BASE_URL}/admin/case/${sessionId}/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return response.json();
  },

  getStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/statistics`);
    return response.json();
  },

  sendCounselorMessage: async (sessionId, message, counselorName) => {
    const response = await fetch(`${API_BASE_URL}/admin/case/${sessionId}/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, counselor_name: counselorName }),
    });
    return response.json();
  },

  exportStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/export/csv`);
    if (!response.ok) {
      throw new Error('Export failed');
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gbv_statistics_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },
};

export default apiService;
