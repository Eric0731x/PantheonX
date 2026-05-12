import api from './client'
export const recordsApi = {
  mine: (params?: object) => api.get('/records/mine', { params }),
  pending: (params?: object) => api.get('/records/pending', { params }),
  audit: (id: string, data: object) => api.post(`/records/${id}/audit`, data),
}
