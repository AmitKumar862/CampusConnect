import axios from 'axios';
export const api = axios.create({ baseURL: '/api', timeout: 20000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('campusconnect_session');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    localStorage.removeItem('campusconnect_session');
    window.dispatchEvent(new Event('campusconnect:expired'));
  }
  return Promise.reject(error);
});
export const errorMessage = error => error.response?.data?.message || (error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : 'Unable to connect. Please try again.');