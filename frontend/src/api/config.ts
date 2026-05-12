import api from './client'
export const configApi = {
  levels: () => api.get('/config/levels'),
  updateLevel: (code: string, data: object) => api.put(`/config/levels/${code}`, data),
  stats: () => api.get('/config/stats'),
}
