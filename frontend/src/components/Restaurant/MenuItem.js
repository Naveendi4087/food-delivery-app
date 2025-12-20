import React from 'react';
import PropTypes from 'prop-types'; 

export const MenuItem = ({ item, onAddToOrder }) => (
  <div className="flex items-center p-3 transition-colors duration-200 rounded-lg hover:bg-gray-100">
    <img 
      className="object-cover w-20 h-20 mr-4 rounded-md" 
      src={item.image_url} 
      alt={item.name} 
    />
    <div className="flex-grow">
      <h4 className="font-semibold">{item.name}</h4>
      <p className="text-sm text-gray-600">{item.description}</p>
    </div>
    <div className="text-right">
      <p className="font-bold text-gray-800">${item.price}</p>
      <button 
        type="button"
        onClick={() => onAddToOrder(item)} 
        className="px-3 py-1 text-sm font-bold text-white transition rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-90"
      >
        Add
      </button>
    </div>
  </div>
);

MenuItem.propTypes = {
  item: PropTypes.shape({
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    image_url: PropTypes.string.isRequired,
  }).isRequired,
  onAddToOrder: PropTypes.func.isRequired,
};