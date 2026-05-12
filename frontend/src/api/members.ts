import api from './client'
export const membersApi = {
  list: (params?: object) => api.get('/members', { params }),
  get: (id: string) => api.get(`/members/${id}`),
  updateStatus: (id: string, data: object) => api.patch(`/members/${id}/status`, data),
  adjustScore: (id: string, data: object) => api.post(`/members/${id}/adjust-score`, data),
  scoreDetails: (params?: object) => api.get('/members/me/score-details', { params }),
  updateProfile: (data: object) => api.put('/members/me', data),
}
