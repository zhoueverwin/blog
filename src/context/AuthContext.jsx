import { createContext, useContext, useEffect, useState } from 'react'
import { getSession, clearSession } from '@/utils/auth'

const AuthContext = createContext()

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const session = getSession()
    if (session) {
      setIsAuthenticated(true)
      setUser({ username: session.username })
    }
    setLoading(false)
  }, [])

  const login = (username, token) => {
    setIsAuthenticated(true)
    setUser({ username })
  }

  const logout = () => {
    clearSession()
    setIsAuthenticated(false)
    setUser(null)
  }

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}