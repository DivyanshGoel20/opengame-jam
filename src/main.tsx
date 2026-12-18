import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { og } from '@opengamehq/sdk'
import '@fontsource/anton/latin-400.css'
import '@fontsource/mr-dafoe/latin-400.css'
import './index.css'
import App from './App.tsx'
import { preloadImages } from './utils/preloadImages'
import { installSandboxForms } from './utils/sandboxForms'

installSandboxForms()
void og.init()
void preloadImages()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
