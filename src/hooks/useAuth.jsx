import { useState, useEffect, createContext, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
// import { UserMatchingService } from '@/services/userMatching'; // Base44 user sync - disabled
import { TokenValidation } from '@/utils/tokenValidation';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('google_token'));

  useEffect(() => {
    if (token) {
      const validation = TokenValidation.validateGoogleToken(token);
      
      if (validation.valid) {
        setUser({
          id: validation.decoded.sub,
          email: validation.decoded.email,
          name: validation.decoded.name,
          picture: validation.decoded.picture,
          full_name: validation.decoded.name
        });
      } else {
        console.warn('Invalid token:', validation.reason);
        localStorage.removeItem('google_token');
        setToken(null);
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (newToken) => {
    try {
      // Validate token first
      const validation = TokenValidation.validateGoogleToken(newToken);
      if (!validation.valid) {
        throw new Error(`Invalid token: ${validation.reason}`);
      }
      
      localStorage.setItem('google_token', newToken);
      setToken(newToken);
      
      // Sync user with database (create or update) - Base44 sync disabled
      // const dbUser = await UserMatchingService.syncUserWithDatabase(newToken);
      
      setUser({
        id: validation.decoded.sub,
        email: validation.decoded.email,
        name: validation.decoded.name,
        picture: validation.decoded.picture,
        full_name: validation.decoded.name
      });
    } catch (error) {
      console.error('Login error:', error);
      // Fallback to basic user info if DB sync fails
      const validation = TokenValidation.validateGoogleToken(newToken);
      if (validation.valid) {
        setUser({
          id: validation.decoded.sub,
          email: validation.decoded.email,
          name: validation.decoded.name,
          picture: validation.decoded.picture,
          full_name: validation.decoded.name
        });
      } else {
        throw error;
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('google_token');
    setToken(null);
    setUser(null);
    window.location.href = '/';
  };

  const value = {
    user,
    loading,
    token,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};