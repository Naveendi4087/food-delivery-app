import React from 'react';

export const Toast = ({ message, onDismiss }) => (
    <div className="fixed z-50 px-5 py-3 text-white rounded-lg shadow-xl top-5 right-5 bg-gradient-to-r from-green-400 to-blue-500 animate-fade-in-out">
        <span>{message}</span>
        <button onClick={onDismiss} className="ml-4 text-lg font-bold leading-none">&times;</button>
    </div>
);