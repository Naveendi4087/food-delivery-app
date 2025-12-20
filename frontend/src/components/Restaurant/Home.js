import React, { useState, useRef, useMemo } from 'react';
import PropTypes from 'prop-types'; 
import { RestaurantCard } from './RestaurantCard';

export const Home = ({ restaurants, setSelectedRestaurant, setView }) => {
  const [search, setSearch] = useState('');
  const searchInputRef = useRef(null); 

  const cuisines = useMemo(() => {
    const uniqueCuisines = [...new Set(restaurants.map(r => r.cuisine))].filter(Boolean);
    return uniqueCuisines.sort((a, b) => a.localeCompare(b));
  }, [restaurants]);

  const handleCategoryClick = (category) => {
    setSearch(category);
    if (searchInputRef.current) {
      searchInputRef.current.value = category; 
    }
  };

  const handleClear = () => {
    setSearch('');
    if (searchInputRef.current) {
      searchInputRef.current.value = ''; 
    }
  };

  const filtered = restaurants.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.cuisine.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-20 bg-gray-50/50">
      {/* 1. Hero Section */}
      <div 
        className="relative flex flex-col items-center justify-center mb-12 overflow-hidden shadow-2xl h-80 rounded-3xl"
        style={{ 
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=80')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover'
        }}
      >
        <div className="px-4 text-center">
          <h2 className="mb-2 text-5xl font-black text-white drop-shadow-lg">
            Epic<span className="text-emerald-400">Eats</span>
          </h2>
          <p className="max-w-md mx-auto text-lg font-medium text-emerald-50">
            Discover the best flavors from top-rated local restaurants delivered to your doorstep.
          </p>
        </div>
      </div>

      {/* 2. STICKY Navigation */}
      <div className="sticky z-40 px-4 mb-10 top-4">
        <div className="max-w-4xl p-2 mx-auto border shadow-xl bg-white/70 backdrop-blur-xl border-white/40 rounded-2xl">
          <div className="flex flex-col items-center gap-3 md:flex-row">
            <div className="relative flex-grow w-full md:w-auto">
              <input 
                ref={searchInputRef}
                type="text"
                placeholder="Craving something specific?"
                className="w-full py-2.5 pl-11 pr-4 transition-all bg-white/50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center w-full overflow-hidden md:w-auto">
              <div className="flex gap-2 px-1 pb-1 overflow-x-auto no-scrollbar mask-linear-gradient">
                <button 
                  onClick={handleClear} 
                  className={`flex-shrink-0 px-5 py-2 text-xs font-black uppercase transition-all rounded-xl shadow-sm border ${
                    search === '' 
                    ? 'bg-emerald-600 text-white border-emerald-600' 
                    : 'bg-white text-gray-600 border-gray-100 hover:bg-emerald-50'
                  }`}
                >
                  All
                </button>
                {cuisines.map(cat => (
                  <button 
                    key={cat} 
                    onClick={() => handleCategoryClick(cat)} 
                    className={`flex-shrink-0 px-5 py-2 text-xs font-black uppercase transition-all rounded-xl shadow-sm border ${
                      search === cat 
                      ? 'bg-emerald-600 text-white border-emerald-600' 
                      : 'bg-white text-gray-600 border-gray-100 hover:bg-emerald-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Restaurant Grid */}
      <div className="px-6 mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black tracking-tight text-gray-800">
            {search ? `${search} Selection` : 'Popular Near You'}
          </h2>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-xs font-bold tracking-widest uppercase text-emerald-700">{filtered.length} Open Now</p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-white border-2 border-dashed border-emerald-50 rounded-3xl">
            <p className="text-lg font-medium text-gray-400">Oops! We couldn't find that flavor.</p>
            <button onClick={handleClear} className="mt-4 font-bold underline text-emerald-600 hover:text-emerald-700 underline-offset-4">Show all restaurants</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((r) => (
              <RestaurantCard 
                key={r.id} 
                restaurant={r} 
                onClick={() => {
                  setSelectedRestaurant(r);
                }} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

Home.propTypes = {
  restaurants: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      cuisine: PropTypes.string,
      image_url: PropTypes.string,
      menu: PropTypes.array
    })
  ).isRequired,
  setSelectedRestaurant: PropTypes.func.isRequired,
  setView: PropTypes.func.isRequired,
};