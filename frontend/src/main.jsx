import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './assets/fonts/fonts.css'
import './index.css'
import './styles/defilement.css'
import './styles/print.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import BootLoader from './components/BootLoader.jsx'
import { initAppAnalytics } from './utils/analytics.js'
import { sweepLegacyLocalData } from './utils/localHygiene.js'
import { resetFavicon } from './utils/favicon.js'

sweepLegacyLocalData()
resetFavicon()
initAppAnalytics()

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
      <BootLoader />
    </ErrorBoundary>
  </StrictMode>,
)
