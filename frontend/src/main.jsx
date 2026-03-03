import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { AuthProvider } from './contexts/AuthContext'; // Renamed from .js to .jsx

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* The AuthProvider wraps the entire App to ensure 
      the V3 initialization state is available globally 
    */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);