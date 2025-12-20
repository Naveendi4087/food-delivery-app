import React, { useState } from "react";
import PropTypes from "prop-types";

export const OrderHistory = ({ orderHistory, onBack, restaurants }) => {
  const [showAll, setShowAll] = useState(false);

  const getRestaurantName = (restaurantId) => {
    const restaurant = restaurants.find((r) => r.id === restaurantId);
    return restaurant ? restaurant.name : "Unknown Restaurant";
  };

  const sortedOrders = [...orderHistory].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  const visibleOrders = showAll ? sortedOrders : sortedOrders.slice(0, 3);

  return (
    <div className="max-w-4xl px-4 mx-auto">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 px-6 py-2.5 mb-8 font-bold text-gray-600 transition bg-white border border-gray-100 rounded-xl shadow-sm hover:bg-emerald-50 hover:text-emerald-700"
      >
        &larr; Back to Dining
      </button>

      <div className="p-8 bg-white border shadow-2xl rounded-3xl border-emerald-50">
        <div className="flex flex-col items-start justify-between gap-6 mb-10 md:flex-row md:items-center">
          <h2 className="text-4xl font-black tracking-tight text-gray-800">
            Order History
          </h2>
          {orderHistory.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="px-6 py-2 text-sm font-black transition-all border-2 text-emerald-700 border-emerald-100 rounded-xl bg-emerald-50 hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
            >
              {showAll ? "Show Latest 3" : `View All ${orderHistory.length} Orders`}
            </button>
          )}
        </div>

        <div className="space-y-8">
          {orderHistory.length === 0 ? (
            <div className="py-20 font-medium text-center text-gray-400">
              No order history found.
            </div>
          ) : (
            visibleOrders.map((order) => {
              const items = order.items.map((name, index) => ({
                name,
                price: Number.parseFloat(order.prices[index]),
              }));

              const groupedItems = items.reduce((acc, item) => {
                if (!acc[item.name]) {
                  acc[item.name] = {
                    name: item.name,
                    quantity: 0,
                    price: item.price,
                  };
                }
                acc[item.name].quantity += 1;
                return acc;
              }, {});

              const totalAmount = items.reduce((sum, i) => sum + i.price, 0);

              return (
                <div
                  key={order.id}
                  className="p-8 transition-all bg-white border shadow-sm border-emerald-50 rounded-3xl hover:border-emerald-200 hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-4 mb-6 md:flex-row md:items-center">
                    <div>
                      <h3 className="text-2xl font-black text-gray-800">
                        {getRestaurantName(order.restaurant_id)}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="px-2 py-0.5 text-[10px] font-black tracking-widest text-emerald-700 bg-emerald-100 rounded uppercase">
                          Order #{order.id}
                        </p>
                        <span className="text-gray-300">•</span>
                        <p className="text-xs font-bold text-gray-400">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <span className={`inline-flex items-center px-4 py-1 text-xs font-black border rounded-full ${
                            order.status === 'PAID' 
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-100' 
                            : 'text-amber-700 bg-amber-50 border-amber-100'
                        }`}>
                            <span className={`w-1.5 h-1.5 mr-2 rounded-full ${order.status === 'PAID' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                            {order.status}
                        </span>
                        {order.status === 'PAID' && (
                             <span className="inline-flex items-center px-4 py-1 text-xs font-black text-blue-700 border border-blue-100 rounded-full bg-blue-50">
                             In Preparation
                         </span>
                        )}
                    </div>
                  </div>

                  <div className="p-6 space-y-4 border border-gray-100 bg-gray-50/50 rounded-2xl">
                    {Object.values(groupedItems).map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-4">
                          <span className="flex items-center justify-center w-8 h-8 text-xs font-black bg-white border rounded-lg shadow-sm text-emerald-700 border-emerald-100">
                            {item.quantity}
                          </span>
                          <span className="font-bold text-gray-700">
                            {item.name}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-gray-600">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between pt-5 mt-2 border-t border-gray-200">
                      <span className="text-xs font-black tracking-widest text-gray-400 uppercase">
                        Payment Summary
                      </span>
                      <span className="text-3xl font-black text-emerald-600">
                        ${totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

OrderHistory.propTypes = {
  orderHistory: PropTypes.array.isRequired,
  onBack: PropTypes.func.isRequired,
  restaurants: PropTypes.array.isRequired,
};