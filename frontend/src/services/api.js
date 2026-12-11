const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

function buildQueryString(params) {
  const entries = Object.entries(params).filter(([, value]) => (
    value !== undefined && value !== null && value !== ''
  ));
  return new URLSearchParams(entries).toString();
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = data.error || { code: 'UNKNOWN_ERROR', message: 'Request failed' };
    throw { status: response.status, ...error };
  }

  return data;
}

export const api = {
  // Scenarios
  getScenarios: () => request('/scenarios'),
  getScenario: (id) => request(`/scenarios/${id}`),
  getPredefinedScenarios: () => request('/scenarios/predefined'),
  createScenario: (data) => request('/scenarios', { method: 'POST', body: data }),
  updateScenario: (id, data) => request(`/scenarios/${id}`, { method: 'PUT', body: data }),
  deleteScenario: (id) => request(`/scenarios/${id}`, { method: 'DELETE' }),

  // Conversations
  startConversation: (data) => request('/conversations/start', { method: 'POST', body: data }),
  sendMessage: (id, message) => request(`/conversations/${id}/message`, { method: 'POST', body: { message } }),
  endConversation: (id) => request(`/conversations/${id}/end`, { method: 'POST' }),
  getConversation: (id) => request(`/conversations/${id}`),
  listConversations: (params = {}) => {
    const query = buildQueryString(params);
    return request(`/conversations${query ? `?${query}` : ''}`);
  },

  // Evaluation
  evaluateConversation: (id) => request(`/conversations/${id}/evaluate`, { method: 'POST' }),
  getEvaluation: (id) => request(`/conversations/${id}/evaluate`),

  // Reports
  getReport: (id) => request(`/reports/${id}`),
  listReports: (params = {}) => {
    const query = buildQueryString(params);
    return request(`/reports${query ? `?${query}` : ''}`);
  },

  // Health
  healthCheck: () => request('/health')
};