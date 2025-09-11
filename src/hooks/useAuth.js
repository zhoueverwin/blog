import { useState, useEffect } from 'react'
import { getSession, clearSession } from '@/utils/auth'

export const useAuth = () => {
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

  return {
    isAuthenticated,
    user,
    loading,
    login,
    logout
  }
}