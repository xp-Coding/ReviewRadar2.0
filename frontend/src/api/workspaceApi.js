import { apiClient } from './client';

export const workspaceApi = {
  getMe: () => apiClient.get('/auth/me'),
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout', {}),

  getWorkspace: () => apiClient.get('/workspace'),
  resetWorkspace: () => apiClient.post('/workspace/reset', {}),

  createApp: (app) => apiClient.post('/apps', app),
  lookupApp: (payload) => apiClient.post('/apps/lookup', payload),
  updateApp: (id, patch) => apiClient.patch(`/apps/${id}`, patch),
  deleteApp: (id) => apiClient.del(`/apps/${id}`),

  createReview: (review) => apiClient.post('/reviews', review),
  bulkCreateReviews: (reviews) => apiClient.post('/reviews/bulk', { reviews }),
  updateReview: (id, patch) => apiClient.patch(`/reviews/${id}`, patch),
  bulkUpdateReviews: (ids, patch) => apiClient.patch('/reviews/bulk', { ids, patch }),

  createCollectionJob: (job, reviews = []) => apiClient.post('/collections', { job, reviews }),
  scrapeReviews: (payload) => apiClient.post('/collections/scrape', payload),

  createAlert: (alert) => apiClient.post('/alerts', alert),
  updateAlert: (id, patch) => apiClient.patch(`/alerts/${id}`, patch),
  deleteAlert: (id) => apiClient.del(`/alerts/${id}`),

  createFeature: (feature) => apiClient.post('/features', feature),
  updateFeature: (id, patch) => apiClient.patch(`/features/${id}`, patch),

  updateSettings: (settings) => apiClient.put('/settings', settings)
};
