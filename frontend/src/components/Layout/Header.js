import React from 'react';
import PropTypes from 'prop-types'; 

export const Header = ({ user, onViewOrders, onLogout }) => (
  <header className="flex items-center justify-between pb-6 mb-8 border-b border-emerald-100">
    <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
      EpicEats
    </h1>
    <div className="flex items-center">
      <span className="hidden mr-6 font-medium text-gray-600 md:block">
        Welcome, <span className="font-bold text-emerald-700">{user?.name}!</span>
      </span>
      <button 
        type="button"
        onClick={onViewOrders} 
        className="px-5 py-2 mr-3 font-bold transition-all text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 active:scale-95"
      >
        My Orders
      </button>
      <button 
        type="button"
        onClick={onLogout} 
        className="px-5 py-2 font-bold text-white transition-all shadow-md bg-rose-500 rounded-xl hover:bg-rose-600 shadow-rose-100 active:scale-95"
      >
        Logout
      </button>
    </div>
  </header>
);

Header.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string, 
  }),
  onViewOrders: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

Header.defaultProps = {
  user: { name: 'Guest' },
};