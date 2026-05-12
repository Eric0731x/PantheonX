import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/i18n/index'
import AppRouter from '@/routes/index'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>
)
