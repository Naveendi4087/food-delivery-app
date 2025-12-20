import { useState } from 'react';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';

export const useOrderManager = (token, user, selectedRestaurant, setOrderHistory) => {
  const [currentOrder, setCurrentOrder] = useState({});
  const [orderStatus, setOrderStatus] = useState({ message: '', type: '' });

  const handleAddToCart = (item) => {
    if (orderStatus.type === 'success') setOrderStatus({ message: '', type: '' });
    setCurrentOrder(prev => ({
      ...prev,
      [item.name]: { ...item, quantity: (prev[item.name]?.quantity || 0) + 1 }
    }));
  };

  const handleRemoveOneFromCart = (itemName) => {
    setCurrentOrder(prev => {
      const newOrder = { ...prev };
      if (newOrder[itemName].quantity > 1) {
        newOrder[itemName].quantity -= 1;
      } else {
        delete newOrder[itemName];
      }
      return newOrder;
    });
  };

  const orderTotal = Object.values(currentOrder)
    .reduce((total, item) => total + (Number.parseFloat(item.price) * item.quantity), 0)
    .toFixed(2);

  const handlePlaceOrder = async () => {
    const itemsArray = Object.values(currentOrder).flatMap(item => 
      new Array(item.quantity).fill({ name: item.name, price: Number.parseFloat(item.price) })
    );

    const orderData = { restaurantId: selectedRestaurant.id, items: itemsArray };
    setOrderStatus({ message: 'Creating order...', type: 'info' });

    try {
      const response = await apiClient.post(ENDPOINTS.ORDERS, orderData, token);
      const orderId = response.orderId;

      setOrderStatus({ message: 'Initiating secure payment...', type: 'info' });

      await apiClient.post(ENDPOINTS.PAYMENTS, {
        orderId,
        userId: user.id,
        amount: orderTotal
      }, token);

      setOrderStatus({ message: 'Order created! Waiting for payment...', type: 'success' });
      setCurrentOrder({});
      apiClient.get(ENDPOINTS.ORDERS, token).then(setOrderHistory);
      setTimeout(() => setOrderStatus({ message: '', type: '' }), 6000);
    } catch (err) {
      console.error('Order creation failed:', err.message);
      setOrderStatus({ message: 'Error processing your request.', type: 'error' });
    }
  };

  return { currentOrder, orderStatus, orderTotal, handleAddToCart, handleRemoveOneFromCart, handlePlaceOrder };
};