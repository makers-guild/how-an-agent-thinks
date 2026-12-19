import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import App from './App.tsx'
import { wantsPlayground } from './shell/url'

// ?playground (dev builds only) opens Alex's panel playground, which is its own dev page,
// playground.html. Production builds drop this branch.
if (import.meta.env.DEV && wantsPlayground(window.location.search)) {
  window.location.replace(`${import.meta.env.BASE_URL}playground.html`)
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
