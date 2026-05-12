import api from './client'
export const benefitsApi = {
  listExchange: (params?: object) => api.get('/benefits/exchange', { params }),
  listLevel: (params?: object) => api.get('/benefits/level', { params }),
  get: (id: string) => api.get(`/benefits/${id}`),
  create: (data: object) => api.post('/benefits', data),
  update: (id: string, data: object) => api.put(`/benefits/${id}`, data),
  updateStatus: (id: string, data: object) => api.patch(`/benefits/${id}/status`, data),
}
