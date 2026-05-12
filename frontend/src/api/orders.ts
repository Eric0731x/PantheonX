import api from './client'
export const ordersApi = {
  exchange: (data: object) => api.post('/orders/exchange', data),
  myOrders: (params?: object) => api.get('/orders/mine', { params }),
  listAll: (params?: object) => api.get('/orders', { params }),
  ship: (id: string, data: object) => api.patch(`/orders/${id}/ship`, data),
  deliver: (id: string) => api.patch(`/orders/${id}/deliver`),
}
