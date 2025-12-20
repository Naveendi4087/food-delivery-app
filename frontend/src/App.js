import React from 'react';
import { useAppState } from './hooks/useAppState';
import { Header } from './components/Layout/Header';
import { AuthPage } from './components/Auth/AuthPage';
import { Home } from './components/Restaurant/Home';
import { Toast } from './components/Layout/Toast';
import { OrderHistory } from './components/Order/OrderHistory';
import { MenuView } from './components/Restaurant/MenuView';

function App() {
  const { state, actions, orderManager } = useAppState();

  if (!state.token) {
    return <AuthPage view={state.view} setView={actions.setView} handleAuthSuccess={actions.handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-50/30">
      <div className="container p-4 mx-auto md:p-8">
        {state.notification && (
          <Toast message={state.notification} onDismiss={() => actions.setNotification(null)} />
        )}
        
        <Header 
          user={state.user} 
          onLogout={actions.logout} 
          onViewOrders={() => actions.setView('orders')}
          onLogoClick={() => actions.setView('restaurants')}
        />
        
        {state.view === 'restaurants' && (
          <Home 
            restaurants={state.restaurants} 
            setSelectedRestaurant={actions.handleSelectRestaurant} 
            setView={actions.setView} 
          />
        )}

        {state.view === 'menu' && state.selectedRestaurant && (
          <MenuView 
            selectedRestaurant={state.selectedRestaurant}
            onBack={() => actions.setView('restaurants')}
            {...orderManager} 
          />
        )}

        {state.view === 'orders' && (
          <OrderHistory 
            orderHistory={state.orderHistory} 
            onBack={() => actions.setView('restaurants')} 
            restaurants={state.restaurants}
          />
        )}
      </div>
    </div>
  );
}

export default App;