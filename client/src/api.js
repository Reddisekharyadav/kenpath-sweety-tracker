const token = () => localStorage.getItem('sweety_token');
async function req(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...options.headers },
  });
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (!res.ok) throw data;
  return data;
}
export const api = {
  register: (body) => req('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => req('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  readings: (date) => req(`/readings?date=${date}`),
  addReading: (body) => req('/readings', { method: 'POST', body: JSON.stringify(body) }),
  updateReading: (id, body) => req(`/readings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteReading: (id) => req(`/readings/${id}`, { method: 'DELETE' }),
  reports: (date) => req(`/reports?date=${date}`),
};
