import api from './client';

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getProfile: () => api.get('/auth/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  addAddress: (payload) => api.post('/auth/addresses', payload).then((r) => r.data),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}`).then((r) => r.data),
  toggleWishlist: (productId) => api.post(`/auth/wishlist/${productId}`).then((r) => r.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
};

export const productAPI = {
  getAll: (params) => api.get('/products', { params }).then((r) => r.data),
  getSuggestions: (q) => api.get('/products/suggestions', { params: { q } }).then((r) => r.data),
  getBySlug: (slug) => api.get(`/products/${slug}`).then((r) => r.data),
  checkPincode: (code) => api.get(`/products/pincode/${code}`).then((r) => r.data),
  addReview: (productId, payload) =>
    api.post(`/products/${productId}/reviews`, payload).then((r) => r.data),
};

export const couponAPI = {
  getOffers: () => api.get('/coupons/offers').then((r) => r.data),
  validate: (code, subtotal) =>
    api.post('/coupons/validate', { code, subtotal }).then((r) => r.data),
};

export const orderAPI = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => api.get('/orders/my-orders').then((r) => r.data),
  track: (orderId, email) =>
    api.get(`/orders/track/${orderId}`, { params: email ? { email } : {} }).then((r) => r.data),
  cancel: (orderId, reason) =>
    api.post(`/orders/${orderId}/cancel`, { reason }).then((r) => r.data),
};

export const paymentAPI = {
  getConfig: () => api.get('/payments/config').then((r) => r.data),
  createRazorpayOrder: (orderId) =>
    api.post('/payments/create-order', { orderId }).then((r) => r.data),
  verifyPayment: (payload) => api.post('/payments/verify', payload).then((r) => r.data),
};

export const publicAPI = {
  getBanners: () => api.get('/public/banners').then((r) => r.data),
  subscribeNewsletter: (email) => api.post('/public/newsletter', { email }).then((r) => r.data),
  submitContact: (payload) => api.post('/public/contact', payload).then((r) => r.data),
};

export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api
      .post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  createProduct: (payload) => api.post('/admin/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => api.put(`/admin/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`).then((r) => r.data),
  getOrders: (status) =>
    api.get('/admin/orders', { params: status ? { status } : {} }).then((r) => r.data),
  updateOrder: (id, payload) => api.put(`/admin/orders/${id}`, payload).then((r) => r.data),
  getCustomers: () => api.get('/admin/customers').then((r) => r.data),
  toggleCustomer: (id) => api.put(`/admin/customers/${id}/toggle`).then((r) => r.data),
  getCoupons: () => api.get('/admin/coupons').then((r) => r.data),
  createCoupon: (payload) => api.post('/admin/coupons', payload).then((r) => r.data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`).then((r) => r.data),
  getBanners: () => api.get('/admin/banners').then((r) => r.data),
  createBanner: (payload) => api.post('/admin/banners', payload).then((r) => r.data),
  updateBanner: (id, payload) => api.put(`/admin/banners/${id}`, payload).then((r) => r.data),
  deleteBanner: (id) => api.delete(`/admin/banners/${id}`).then((r) => r.data),
  getMessages: () => api.get('/admin/messages').then((r) => r.data),
  resolveMessage: (id, status) =>
    api.put(`/admin/messages/${id}`, { status }).then((r) => r.data),
};
