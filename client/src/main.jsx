import { ThemeProvider } from './theme/ThemeContext.jsx'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { RoleProvider } from './context/RoleContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider> 
      <AuthProvider>
      <RoleProvider>
    <App />
    </RoleProvider>
    </AuthProvider>
    </ThemeProvider>
  </StrictMode>
)
