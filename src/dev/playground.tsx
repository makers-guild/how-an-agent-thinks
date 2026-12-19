// [A] Entry point for playground.html (dev only).
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/tokens.css'
import '../styles/global.css'
import './playground.css'
import { PanelsPlayground } from './PanelsPlayground'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PanelsPlayground />
  </StrictMode>,
)
