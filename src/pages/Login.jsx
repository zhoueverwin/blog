import { useEffect } from 'react'
import { useAuthContext } from '@/context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import LoginForm from '@/components/auth/LoginForm'

const Login = () => {
  const { isAuthenticated } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  const handleLoginSuccess = () => {
    const from = location.state?.from?.pathname || '/dashboard'
    navigate(from, { replace: true })
  }

  return <LoginForm onSuccess={handleLoginSuccess} />
}

export default Login