import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/newsreader/wght.css'
import '@fontsource-variable/newsreader/wght-italic.css'
import '@fontsource-variable/caveat/wght.css'
import './styles/index.css'
import App from './App.jsx'
import { site } from './site.config.js'

// Motion is opt-in: without the class, every animation rule is skipped and content is
// simply there. Follows the visitor's reduced-motion setting live.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const applyMotion = () => document.documentElement.classList.toggle('motion', !reduced.matches)
applyMotion()
reduced.addEventListener('change', applyMotion)

document.title = site.title

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
