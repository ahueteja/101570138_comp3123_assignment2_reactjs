import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api/v1', timeout: 15000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && error.config?.url?.startsWith('/emp/')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('session-expired'));
  }
  return Promise.reject(error);
});
export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  if (error.response.status === 429) return 'Too many authentication attempts. Please wait and try again.';
  const data = error.response.data;
  if (Array.isArray(data?.details)) return data.details.join('. ');
  return typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.';
}
export function pictureURL(path) {
  return path ? new URL(path, new URL(api.defaults.baseURL, window.location.origin)).href : '';
}
export const employees = {
  list: params => api.get(Object.keys(params).length ? '/emp/employees/search' : '/emp/employees', { params }),
  get: id => api.get(`/emp/employees/${encodeURIComponent(id)}`),
  create: data => api.post('/emp/employees', data),
  update: (id, data) => api.put(`/emp/employees/${encodeURIComponent(id)}`, data),
  remove: id => api.delete('/emp/employees', { params: { eid: id } }),
};
