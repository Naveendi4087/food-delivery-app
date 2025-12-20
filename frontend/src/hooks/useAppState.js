import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { useWebSocket } from './useWebSocket';
import { useOrderManager } from './useOrderManager';

export const useAppState = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [view, setView] = useState(token ? 'restaurants' : 'login');
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [notification, setNotification] = useState(null);

  const handleWsMessage = useCallback((data) => {
    if (data.type === 'order_notification') {
      setNotification(data.message);
      setTimeout(() => setNotification(null), 5000);
      apiClient.get(ENDPOINTS.ORDERS, token).then(setOrderHistory);
    }
  }, [token]);

  useWebSocket(token, handleWsMessage);

  // Initialize the Order Manager with the required state
  const orderManager = useOrderManager(token, user, selectedRestaurant, setOrderHistory);

  useEffect(() => {
    if (token) {
      apiClient.get(ENDPOINTS.RESTAURANTS, token).then(setRestaurants);
      apiClient.get(ENDPOINTS.ORDERS, token).then(setOrderHistory);
    }
  }, [token]);

  const handleSelectRestaurant = async (restaurant) => {
    const fullData = await apiClient.get(ENDPOINTS.RESTAURANT_MENU(restaurant.id), token);
    setSelectedRestaurant(fullData);
    setView('menu');
  };

  const handleAuthSuccess = (data) => {
    if (!data) return setView('login');
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setView('restaurants');
  };

  const logout = () => { 
    localStorage.clear(); 
    window.location.reload(); 
  };

  return {
    state: { token, user, view, restaurants, selectedRestaurant, orderHistory, notification },
    actions: { setView, handleSelectRestaurant, handleAuthSuccess, logout, setNotification },
    orderManager 
  };
};