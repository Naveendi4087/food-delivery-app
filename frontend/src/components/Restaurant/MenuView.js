import React from 'react';
import PropTypes from 'prop-types';
import { MenuItem } from './MenuItem';

export const MenuView = ({ 
  selectedRestaurant, 
  onBack, 
  currentOrder, 
  orderTotal, 
  orderStatus, 
  handleAddToCart, 
  handleRemoveOneFromCart, 
  handlePlaceOrder 
}) => {
  let statusClasses = 'bg-amber-50 text-amber-800 border-amber-100';
  if (orderStatus.type === 'success') {
    statusClasses = 'bg-emerald-50 text-emerald-800 border-emerald-100';
  } else if (orderStatus.type === 'error') {
    statusClasses = 'bg-rose-50 text-rose-800 border-rose-100';
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button 
        onClick={onBack} 
        className="px-5 py-2.5 mb-6 font-bold text-gray-600 bg-white border border-gray-100 rounded-xl shadow-sm hover:bg-emerald-50 hover:text-emerald-700 transition-all"
      >
        &larr; Back to Dining
      </button>
      
      <div className="p-8 bg-white border shadow-2xl rounded-3xl border-emerald-50">
        <div className="mb-10">
          <h2 className="text-4xl font-black tracking-tight text-gray-800">{selectedRestaurant.name}</h2>
          <p className="mt-1 text-xs font-bold tracking-widest uppercase text-emerald-600">{selectedRestaurant.cuisine}</p>
        </div>

        <div className="mb-12 space-y-6">
          {selectedRestaurant.menu.map(item => (
            <MenuItem key={item.id} item={item} onAddToOrder={handleAddToCart} />
          ))}
        </div>

        <div className="pt-8 border-t-2 border-dashed border-emerald-100">
          <h3 className="flex items-center mb-6 text-2xl font-black text-gray-800">
            <span className="flex items-center justify-center w-8 h-8 mr-3 text-sm rounded-lg text-emerald-700 bg-emerald-100">
              {Object.values(currentOrder).reduce((a, b) => a + b.quantity, 0)}
            </span>Your Basket
          </h3>
          
          <div className="mb-8 space-y-4">
            {Object.keys(currentOrder).length === 0 ? (
              <p className="py-4 italic text-center text-gray-400">Your basket is empty.</p>
            ) : (
              Object.values(currentOrder).map((item) => (
                <div key={item.name} className="flex items-center justify-between p-4 transition-all bg-white border border-gray-100 rounded-2xl hover:border-emerald-200">
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-800">{item.name}</span>
                    <span className="text-xs font-bold text-emerald-600">${item.price} each</span>
                  </div>
                  <div className="flex items-center gap-4 bg-gray-50 p-1.5 rounded-xl">
                    <button onClick={() => handleRemoveOneFromCart(item.name)} className="w-8 h-8 font-bold hover:text-rose-500">-</button>
                    <span className="w-4 font-black text-center">{item.quantity}</span>
                    <button onClick={() => handleAddToCart(item)} className="w-8 h-8 font-bold hover:text-emerald-500">+</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between px-2 pt-6 mb-8 font-black border-t border-gray-100">
            <span className="text-xs tracking-widest text-gray-400 uppercase">Total Amount</span>
            <span className="text-4xl text-emerald-600">${orderTotal}</span>
          </div>

          <button 
            onClick={handlePlaceOrder} 
            disabled={Object.keys(currentOrder).length === 0} 
            className="w-full py-4 font-black text-white transition-all shadow-xl bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl active:scale-95 disabled:grayscale disabled:opacity-50"
          >
            Confirm & Place Order
          </button>

          {orderStatus.message && (
            <div className={`mt-6 p-4 text-center rounded-2xl font-bold animate-pulse border-2 transition-all duration-500 ${statusClasses}`}>
              {orderStatus.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

MenuView.propTypes = {
  selectedRestaurant: PropTypes.object.isRequired,
  onBack: PropTypes.func.isRequired,
  currentOrder: PropTypes.object.isRequired,
  orderTotal: PropTypes.string.isRequired,
  orderStatus: PropTypes.object.isRequired,
  handleAddToCart: PropTypes.func.isRequired,
  handleRemoveOneFromCart: PropTypes.func.isRequired,
  handlePlaceOrder: PropTypes.func.isRequired,
};