import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Liberland Web type: Playfair Display (display), Archivo (text), IBM Plex Mono (record). Self-hosted, no runtime requests.
import '@fontsource/playfair-display/400.css'
import '@fontsource/playfair-display/500.css'
import '@fontsource/archivo/400.css'
import '@fontsource/archivo/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles.css'
import App from './App'
import { initAnalytics } from './analytics'

initAnalytics()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
