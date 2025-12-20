export const ENDPOINTS = {
  LOGIN: '/api/users/login',
  REGISTER: '/api/users/register',
  RESTAURANTS: '/api/restaurants',
  RESTAURANT_MENU: (id) => `/api/restaurants/${id}/menu`,
  ORDERS: '/api/orders',
  PAYMENTS: '/api/payments',
  WS: (token) => `ws://${window.location.host}/ws?token=${token}`
};