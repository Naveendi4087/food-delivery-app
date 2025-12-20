import React from 'react';
import PropTypes from 'prop-types';

export const RestaurantCard = ({ restaurant, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col w-full overflow-hidden text-left transition-all duration-500 bg-white border shadow-sm border-gray-50 group rounded-3xl hover:shadow-2xl hover:-translate-y-2 focus:outline-none focus:ring-4 focus:ring-emerald-100"
    >
      <div className="relative w-full h-40 overflow-hidden bg-gray-200">
        <img
          className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
          src={restaurant.image_url}
          alt={restaurant.name}
          loading="lazy"
        />
        <div className="absolute px-3 py-1 border shadow-lg top-3 left-3 bg-white/80 backdrop-blur-md rounded-xl border-white/50">
          <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">
            {restaurant.cuisine}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-black leading-tight text-gray-800 transition-colors group-hover:text-emerald-600 line-clamp-1">
          {restaurant.name}
        </h3>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-lg">
            <span className="text-xs text-amber-500">★</span>
            <span className="text-xs font-black text-amber-700">4.2</span>
          </div>
          <div className="flex items-center gap-1">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-tighter">
              20-30 min
            </p>
          </div>
        </div>
      </div>
    </button>
  );
};

RestaurantCard.propTypes = {
  restaurant: PropTypes.shape({
    image_url: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    cuisine: PropTypes.string.isRequired,
  }).isRequired,
  onClick: PropTypes.func.isRequired,
};