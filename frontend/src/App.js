import React, { useState, useEffect, useRef } from 'react';

const api = {
  get: (url, token) => fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
  }),
  
  post: (url, data, token) => fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    body: JSON.stringify(data)
  })
};

const RestaurantCard = ({ restaurant, onClick }) => (
  <div onClick={onClick} className="bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer transform hover:scale-105 transition-transform duration-300">
    <img className="w-full h-48 object-cover" src={restaurant.image_url} alt={restaurant.name} />
    <div className="p-6">
      <h3 className="text-xl font-bold text-gray-800">{restaurant.name}</h3>
      <p className="text-gray-600">{restaurant.cuisine}</p>
    </div>
  </div>
);

const MenuItem = ({ item, onAddToOrder }) => (
  <div className="flex items-center p-3 rounded-lg hover:bg-gray-100 transition-colors duration-200">
    <img className="w-20 h-20 object-cover rounded-md mr-4" src={item.image_url} alt={item.name} />
    <div className="flex-grow">
      <h4 className="font-semibold">{item.name}</h4>
      <p className="text-sm text-gray-600">{item.description}</p>
    </div>
    <div className="text-right">
      <p className="font-bold text-gray-800">${item.price}</p>
      <button onClick={() => onAddToOrder(item)} className="text-sm bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-1 px-3 rounded-full hover:opacity-90 transition">Add</button>
    </div>
  </div>
);

const AuthForm = ({ isRegister = false, onAuthSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const url = isRegister ? '/api/users/register' : '/api/users/login';
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const response = await api.post(url, payload);
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Authentication failed');
      }
      const data = await response.json();
      if (isRegister) {
        alert('Registration successful! Please log in.');
        onAuthSuccess(null); 
      } else {
        onAuthSuccess(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Name" required className="w-full p-2 mb-4 border rounded"/>}
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="w-full p-2 mb-4 border rounded"/>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="w-full p-2 mb-4 border rounded"/>
        <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600">{isRegister ? 'Register' : 'Login'}</button>
        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
      </form>
    </div>
  );
};

const Toast = ({ message, onDismiss }) => (
    <div className="fixed top-5 right-5 bg-gradient-to-r from-green-400 to-blue-500 text-white py-3 px-5 rounded-lg shadow-xl animate-fade-in-out">
        <span>{message}</span>
        <button onClick={onDismiss} className="ml-4 font-bold text-lg leading-none">&times;</button>
    </div>
);

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [view, setView] = useState(token ? 'restaurants' : 'login');
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [currentOrder, setCurrentOrder] = useState([]);
  const [orderStatus, setOrderStatus] = useState({ message: '', type: '' });
  const [orderHistory, setOrderHistory] = useState([]);
  const [notification, setNotification] = useState(null);
  const ws = useRef(null);

  useEffect(() => {
    if (token) {
      api.get('/api/restaurants', token)
        .then(data => setRestaurants(data))
        .catch(err => console.error("Could not load restaurants:", err));

      const wsUrl = `ws://${window.location.host}/ws?token=${token}`;
      ws.current = new WebSocket(wsUrl);
      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'order_notification') {
          setNotification(data.message);
          setTimeout(() => setNotification(null), 5000);
        }
      };
      return () => ws.current.close();
    }
  }, [token]);

  const handleAuthSuccess = (data) => {
    if (data) {
      const { token, user } = data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      setView('restaurants');
    } else {
      setView('login');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setView('login');
  };

  const handleSelectRestaurant = (restaurantId) => {
    api.get(`/api/restaurants/${restaurantId}/menu`, token)
      .then(data => {
        setSelectedRestaurant(data);
        setView('menu');
      })
      .catch(err => console.error("Could not load menu:", err));
  };
  
  const handleViewOrders = () => {
    api.get('/api/orders', token)
      .then(data => {
        setOrderHistory(data);
        setView('orders');
      })
      .catch(err => console.error("Could not load order history:", err));
  };

  const handlePlaceOrder = async () => {
    const orderData = { restaurantId: selectedRestaurant.id, items: currentOrder.map(item => item.name) };
    setOrderStatus({ message: 'Placing order...', type: 'info' });
    try {
      const response = await api.post('/api/orders', orderData, token);
      if (!response.ok) throw new Error('Order failed');
      const result = await response.text();
      setOrderStatus({ message: `Success: ${result}`, type: 'success' });
      setCurrentOrder([]);
    } catch (err) {
      setOrderStatus({ message: 'Error: Could not place order.', type: 'error' });
    }
  };

  const orderTotal = currentOrder.reduce((total, item) => total + parseFloat(item.price), 0).toFixed(2);
  const getStatusColor = () => {
    if (orderStatus.type === 'success') return 'bg-green-100 text-green-800';
    if (orderStatus.type === 'error') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  if (!token) {
    return (
      <div className="container mx-auto p-8">
        {view === 'login' ? (
          <>
            <AuthForm onAuthSuccess={handleAuthSuccess} />
            <p className="text-center mt-4">Don't have an account? <button onClick={() => setView('register')} className="text-blue-500 hover:underline">Register</button></p>
          </>
        ) : (
          <>
            <AuthForm isRegister onAuthSuccess={handleAuthSuccess} />
            <p className="text-center mt-4">Already have an account? <button onClick={() => setView('login')} className="text-blue-500 hover:underline">Login</button></p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto p-4 md:p-8">
            {notification && <Toast message={notification} onDismiss={() => setNotification(null)} />}
            <header className="flex justify-between items-center mb-8 pb-4 border-b">
                <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">EpicEats</h1>
                <div>
                    <span className="mr-4 text-gray-700">Welcome, <strong>{user.name}!</strong></span>
                    <button onClick={handleViewOrders} className="bg-gray-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-600 mr-2 transition-colors">My Orders</button>
                    <button onClick={handleLogout} className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors">Logout</button>
                </div>
            </header>
            
            {view === 'restaurants' && (
              <div>
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">Available Restaurants</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restaurants.map(r => <RestaurantCard key={r.id} restaurant={r} onClick={() => handleSelectRestaurant(r.id)} />)}
                </div>
              </div>
            )}

            {view === 'menu' && selectedRestaurant && (
              <div>
                <button onClick={() => setView('restaurants')} className="mb-4 bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition">&larr; Back</button>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-3xl font-bold mb-2">{selectedRestaurant.name}</h2>
                  <p className="text-gray-600 mb-6">{selectedRestaurant.cuisine}</p>
                  <div className="space-y-4 mb-6">{selectedRestaurant.menu.map(item => <MenuItem key={item.id} item={item} onAddToOrder={item => setCurrentOrder(o => [...o, item])} />)}</div>
                  <div className="border-t pt-4">
                    <h3 className="text-xl font-semibold">Your Order</h3>
                    <div className="my-4 space-y-2">{currentOrder.length === 0 ? <p className="text-gray-500">Your order is empty.</p> : currentOrder.map((item, i) => <div key={i} className="flex justify-between"><span>{item.name}</span><span>${item.price}</span></div>)}</div>
                    <div className="text-right font-bold text-2xl mb-4">Total: ${orderTotal}</div>
                    <button onClick={handlePlaceOrder} disabled={currentOrder.length === 0} className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 disabled:bg-gray-400">Place Order</button>
                    {orderStatus.message && <div className={`mt-4 p-3 text-center rounded-md ${getStatusColor()}`}>{orderStatus.message}</div>}
                  </div>
                </div>
              </div>
            )}

            {view === 'orders' && (
              <div>
                <button onClick={() => setView('restaurants')} className="mb-4 bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition">&larr; Back to Restaurants</button>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-3xl font-bold mb-6">Your Order History</h2>
                  <div className="space-y-4">
                    {orderHistory.length === 0 ? <p>You have no past orders.</p> : orderHistory.map(order => (
                      <div key={order.id} className="border p-4 rounded-lg">
                        <p className="font-bold">Order #{order.id}</p>
                        <p>Items: {order.items.join(', ')}</p>
                        <p className="text-sm text-gray-500">Ordered on: {new Date(order.created_at).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
        </div>
    </div>
  );
}

export default App;
