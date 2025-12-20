import React from 'react';
import PropTypes from 'prop-types'; 
import { AuthForm } from './AuthForm';

export const AuthPage = ({ view, setView, handleAuthSuccess }) => {
  return (
    <div 
      className="flex flex-col items-center justify-center min-h-screen transition-all duration-500 bg-center bg-no-repeat bg-cover"
      style={{ 
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')` 
      }}
    >
      <div className="w-full max-w-md px-6">
        <div className="mb-8 text-center">
           <h1 className="text-5xl font-black tracking-tighter text-white drop-shadow-xl">
            Epic<span className="text-emerald-400">Eats</span>
          </h1>
        </div>

        <AuthForm isRegister={view === 'register'} onAuthSuccess={handleAuthSuccess} />
        
        <button 
          type="button"
          onClick={() => setView(view === 'login' ? 'register' : 'login')} 
          className="w-full mt-8 text-sm font-bold tracking-widest text-center uppercase transition-colors text-emerald-50 hover:text-emerald-300 drop-shadow-md"
        >
          {view === 'login' ? "New here? Create an account" : "Already a member? Login"}
        </button>
      </div>
    </div>
  );
};

AuthPage.propTypes = {
  view: PropTypes.string.isRequired,
  setView: PropTypes.func.isRequired,
  handleAuthSuccess: PropTypes.func.isRequired,
};