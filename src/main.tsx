import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './motion.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`).catch(() => {
      // The toolkit remains available when offline caching is unavailable.
    })
  })
}
