import API from './axios';

// Auth API
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  verifyEmail: (data) => API.post('/auth/verify-email', data),
  login: (data) => API.post('/auth/login', data),
  verify2FA: (data) => API.post('/auth/verify-2fa', data),
  getMe: () => API.get('/auth/me'),
  resendOtp: (data) => API.post('/auth/resend-otp', data),
};

// Articles API
export const articlesAPI = {
  getAll: (params) => API.get('/articles', { params }),
  getBySlug: (slug) => API.get(`/articles/slug/${slug}`),
  getById: (id) => API.get(`/articles/${id}`),
  getMyArticles: (params) => API.get('/articles/my-articles', { params }),
  create: (data) => API.post('/articles', data),
  update: (id, data) => API.put(`/articles/${id}`, data),
  delete: (id) => API.delete(`/articles/${id}`),
  toggleLike: (id) => API.put(`/articles/${id}/like`),
};

// Comments API
export const commentsAPI = {
  getByArticle: (articleId) => API.get(`/comments/article/${articleId}`),
  create: (data) => API.post('/comments', data),
  delete: (id) => API.delete(`/comments/${id}`),
};

// Reports API
export const reportsAPI = {
  create: (data) => API.post('/reports', data),
  getAll: (params) => API.get('/reports', { params }),
  updateStatus: (id, data) => API.put(`/reports/${id}`, data),
};

// Users API
export const usersAPI = {
  getProfile: (id) => API.get(`/users/${id}`),
  updateProfile: (data) => API.put('/users/profile', data),
  getMyStats: () => API.get('/users/my-stats'),
  requestModerator: (data) => API.post('/users/request-moderator', data),
};

// Admin API
export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: (params) => API.get('/admin/users', { params }),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getModeratorRequests: (params) => API.get('/admin/moderator-requests', { params }),
  handleModeratorRequest: (id, data) => API.put(`/admin/moderator-requests/${id}`, data),
};

// Moderator API
export const moderatorAPI = {
  getDashboard: () => API.get('/moderator/dashboard'),
  deleteUser: (id) => API.delete(`/moderator/users/${id}`),
};
