import api from './client'
export const activitiesApi = {
  list: (params?: object) => api.get('/activities', { params }),
  get: (id: string) => api.get(`/activities/${id}`),
  create: (data: object) => api.post('/activities', data),
  participate: (id: string) => api.post(`/activities/${id}/participate`),
  submit: (id: string, data: object) => api.post(`/activities/${id}/submit`, data),
  audit: (id: string, data: object) => api.post(`/activities/${id}/audit`, data),
}
