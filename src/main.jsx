import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyTheme, initialTheme } from '@/components/home/ThemeToggle'
import { installBfcacheHandlers } from '@/lib/bfcache'

applyTheme(initialTheme());
installBfcacheHandlers();

// Reinforce iOS swipe-back fix at JS entry point
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)