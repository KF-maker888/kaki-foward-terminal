import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Versi baru app dipasang sendiri: semak kemas kini setiap 10 minit dan bila tab dibuka semula.
import { registerSW } from 'virtual:pwa-register';
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => reg.update().catch(() => { /* tiada internet: cuba lagi nanti */ });
    setInterval(check, 10 * 60 * 1000);
    window.addEventListener('kf-refresh', check);          // butang Muat semula
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }
});
