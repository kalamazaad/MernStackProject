const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const details = Array.isArray(data.details) ? ` (${data.details.join(' ')})` : '';
    throw new Error(`${data.error || 'Request failed'}${details}`);
  }

  return data;
}

export const tasksApi = {
  health: () => request('/health'),

  list: ({ status = 'all', priority = 'all', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status !== 'all') params.set('status', status);
    if (priority !== 'all') params.set('priority', priority);
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return request(`/tasks${qs ? `?${qs}` : ''}`);
  },

  create: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),

  update: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  remove: (id) =>
    request(`/tasks/${id}`, { method: 'DELETE' }),
};
