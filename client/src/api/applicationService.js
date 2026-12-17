import api from './axios';

export async function list(params = {}) {
  const query = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value != null),
  );
  const { data } = await api.get('/applications', { params: query });
  return data;
}

export async function create(application) {
  const { data } = await api.post('/applications', application);
  return data;
}

export async function update(id, application) {
  const { data } = await api.put(`/applications/${id}`, application);
  return data;
}

export async function updateStatus(id, status) {
  const { data } = await api.patch(`/applications/${id}/status`, { status });
  return data;
}

export async function remove(id) {
  const { data } = await api.delete(`/applications/${id}`);
  return data;
}

export async function getStats() {
  const { data } = await api.get('/applications/stats');
  return data;
}
