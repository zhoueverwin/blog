import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from '@/App.jsx'
import '@/index.css'

console.log('Main.jsx loaded, creating React root...')

const rootElement = document.getElementById('root')
console.log('Root element found:', rootElement)

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement)
  console.log('React root created, rendering App...')
  
  root.render(
    <React.StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </React.StrictMode>
  )
  
  console.log('App rendered successfully!')
} else {
  console.error('Root element not found!')
} 