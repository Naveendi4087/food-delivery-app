import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { apiClient } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';

export const AuthForm = ({ isRegister = false, onAuthSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const url = isRegister ? ENDPOINTS.REGISTER : ENDPOINTS.LOGIN;
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const data = await apiClient.post(url, payload);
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
    <div className="max-w-md p-10 mx-auto border shadow-2xl bg-white/95 backdrop-blur-sm rounded-3xl border-white/20">
      <h2 className="mb-8 text-3xl font-black tracking-tight text-center text-gray-800">
        {isRegister ? 'Create Account' : 'Welcome Back'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            required
            className="w-full px-5 py-3 transition-all border border-gray-100 rounded-2xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address"
          required
          className="w-full px-5 py-3 transition-all border border-gray-100 rounded-2xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          className="w-full px-5 py-3 transition-all border border-gray-100 rounded-2xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          className="w-full px-4 py-4 mt-4 font-black text-white transition-all transform shadow-lg bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl hover:shadow-emerald-200 hover:-translate-y-1 active:scale-95"
        >
          {isRegister ? 'Sign Up' : 'Login'}
        </button>
        {error && (
          <p className="mt-4 text-sm font-bold text-center text-rose-500 animate-shake">
            {error}
          </p>
        )}
      </form>
    </div>
  );
};

AuthForm.propTypes = {
  isRegister: PropTypes.bool,
  onAuthSuccess: PropTypes.func.isRequired,
};