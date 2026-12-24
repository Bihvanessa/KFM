import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/app/App.jsx'
import '@/index.css'

// After a new version goes online, a page left open may ask for a file that was replaced.
// Reload once to pick up the new version instead of showing a broken page.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('kfm-reloaded-at') || 0)
  if (Date.now() - last < 30_000) return // already tried: let the error page show
  event.preventDefault()
  sessionStorage.setItem('kfm-reloaded-at', String(Date.now()))
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
