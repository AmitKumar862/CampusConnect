import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './styles.css';
import './pages.css';
createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><AuthProvider><App />
    <Toaster position="bottom-right" toastOptions={{ duration: 3500, style: { background: '#17363a', color: '#fff', borderRadius: '12px' } }} />
  </AuthProvider></BrowserRouter></React.StrictMode>
);