import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { og } from '@opengamehq/sdk'
import './index.css'
import App from './App.tsx'
import { installSandboxForms } from './utils/sandboxForms'

installSandboxForms()
void og.init()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
