import axios from 'axios';


const BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token
api.interceptors.request.use(config => {
  const isAdminRoute = window.location.pathname.startsWith('/admin');

  const token = isAdminRoute
    ? localStorage.getItem('admin_token')
    : localStorage.getItem('catering_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      const isAdminRoute = window.location.pathname.startsWith('/admin');

      if (isAdminRoute) {
        localStorage.removeItem('admin_token');
        window.location.href = '/admin/login';
      } else {
        localStorage.removeItem('catering_token');
        window.location.href = '/customer/auth';
      }
    }

    return Promise.reject(err);
  }
);

// ── AUTH ──────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── CUSTOMER AUTH ──────────────────────────────────────────
export const customerAPI = {
  register: (data) => api.post('/customer/register', data),
  login: (data) => api.post('/customer/login', data),
};

// ── APIs ───────────────────────────────────────────────────
export const categoriesAPI = {
  create: (data) => api.post('/categories', data),
  getAll: () => api.get('/categories'),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),

};

export const menuAPI = {
  getAll: () => api.get('/menu'),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  remove: (id) => api.delete(`/menu/${id}`),
  toggle: (id) => api.patch(`/menu/${id}/toggle`),
};

export const packagesAPI = {
  getAll: () => api.get('/packages'),
  update: (id, data) => api.put(`/packages/${id}`, data),
  create: (data) => api.post('/packages', data),
  remove: (id) => api.delete(`/packages/${id}`),
  toggle: (id) => api.patch(`/packages/${id}/toggle`),
};

export const enquiriesAPI = {
  getAll: (params = {}) => api.get('/enquiries', { params }),
  getStats: () => api.get('/enquiries/stats'),
  getOne: (id) => api.get(`/enquiries/${id}`),
  create: (data) => api.post('/enquiries', data),
  updateStatus: (id, status) =>
    api.patch(`/enquiries/${id}/status`, { status }),
  remove: (id) => api.delete(`/enquiries/${id}`),

};

export const settingsAPI = {
  getAll: () => api.get('/settings'),
  updateAll: (data) => api.put('/settings', data),

};

export const paymentAPI = {
  createSession: (data) => api.post('/payment/create-session', data),
  
};

export default api;