import React, { useState, useEffect } from 'react';

// --- Reusable Components ---

const RestaurantCard = ({ restaurant, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform hover:-translate-y-1 transition-transform duration-300"
  >
    <div className="p-6">
      <h3 className="text-xl font-bold text-gray-800">{restaurant.name}</h3>
      <p className="text-gray-600">{restaurant.cuisine}</p>
    </div>
  </div>
);

const MenuItem = ({ item, onAddToOrder }) => (
  <div className="flex justify-between items-center p-3 rounded-lg hover:bg-gray-50">
    <div>
      <h4 className="font-semibold">{item.name}</h4>
      <p className="text-sm text-gray-600">{item.description}</p>
    </div>
    <div className="text-right">
      <p className="font-bold text-gray-800">${item.price}</p>
      <button 
        onClick={() => onAddToOrder(item)}
        className="add-to-order-btn text-sm bg-blue-500 text-white font-bold py-1 px-3 rounded-full hover:bg-blue-600 transition"
      >
        Add
      </button>
    </div>
  </div>
);

// --- Main App Component ---

function App() {
  const [view, setView] = useState('restaurants'); // 'restaurants' or 'menu'
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [currentOrder, setCurrentOrder] = useState([]);
  const [orderStatus, setOrderStatus] = useState({ message: '', type: '' }); // type: 'success', 'error', 'info'

  // Fetch all restaurants on initial load
  useEffect(() => {
    fetch('/api/restaurants')
      .then(res => res.json())
      .then(data => setRestaurants(data))
      .catch(err => console.error("Could not load restaurants:", err));
  }, []);

  // Fetch menu when a restaurant is selected
  const handleSelectRestaurant = (restaurantId) => {
    fetch(`/api/restaurants/${restaurantId}/menu`)
      .then(res => res.json())
      .then(data => {
        setSelectedRestaurant(data);
        setView('menu');
      })
      .catch(err => console.error("Could not load menu:", err));
  };
  
  const handleAddToOrder = (item) => {
    setCurrentOrder(prevOrder => [...prevOrder, item]);
  };

  const handlePlaceOrder = () => {
    const orderData = {
      userId: '1', // Hardcoded for this example
      restaurantId: selectedRestaurant.id,
      items: currentOrder.map(item => item.name)
    };

    setOrderStatus({ message: 'Placing order...', type: 'info' });

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    })
    .then(res => {
      if (!res.ok) throw new Error('Order failed');
      return res.text();
    })
    .then(result => {
      setOrderStatus({ message: `Success: ${result}`, type: 'success' });
      setCurrentOrder([]);
    })
    .catch(err => {
      setOrderStatus({ message: 'Error: Could not place order.', type: 'error' });
      console.error(err);
    });
  };

  const orderTotal = currentOrder.reduce((total, item) => total + parseFloat(item.price), 0).toFixed(2);
  
  const getStatusColor = () => {
    if (orderStatus.type === 'success') return 'bg-green-100 text-green-800';
    if (orderStatus.type === 'error') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">Order Food</h1>

      {view === 'restaurants' && (
        <div>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Available Restaurants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map(r => (
              <RestaurantCard key={r.id} restaurant={r} onClick={() => handleSelectRestaurant(r.id)} />
            ))}
          </div>
        </div>
      )}

      {view === 'menu' && selectedRestaurant && (
        <div>
          <button onClick={() => setView('restaurants')} className="mb-4 bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition duration-300">&larr; Back to Restaurants</button>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-3xl font-bold mb-2">{selectedRestaurant.name}</h2>
            <p className="text-gray-600 mb-6">{selectedRestaurant.cuisine}</p>
            <div className="space-y-4 mb-6">
              {selectedRestaurant.menu.map(item => (
                <MenuItem key={item.id} item={item} onAddToOrder={handleAddToOrder} />
              ))}
            </div>
            <div className="border-t pt-4">
              <h3 className="text-xl font-semibold">Your Order</h3>
              <div className="my-4 space-y-2">
                {currentOrder.length === 0 ? (
                  <p className="text-gray-500">Your order is empty.</p>
                ) : (
                  currentOrder.map((item, index) => (
                    <div key={index} className="flex justify-between">
                      <span>{item.name}</span>
                      <span>${item.price}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="text-right font-bold text-2xl mb-4">Total: ${orderTotal}</div>
              <button onClick={handlePlaceOrder} disabled={currentOrder.length === 0} className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition duration-300 disabled:bg-gray-400">Place Order</button>
              {orderStatus.message && (
                <div className={`mt-4 p-3 text-center rounded-md ${getStatusColor()}`}>
                  {orderStatus.message}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;