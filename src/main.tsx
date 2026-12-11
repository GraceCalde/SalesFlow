import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { seedDatabase } from '@/infrastructure/seed/seed.service'
import './index.css'
import App from './App'

seedDatabase()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)