import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('abixo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('abixo_token')));

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('abixo_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await authAPI.getProfile();
      setUser(data.user);
      localStorage.setItem('abixo_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('abixo_token');
      localStorage.removeItem('abixo_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const data = await authAPI.login({ email, password });
    localStorage.setItem('abixo_token', data.token);
    localStorage.setItem('abixo_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authAPI.register(payload);
    localStorage.setItem('abixo_token', data.token);
    localStorage.setItem('abixo_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('abixo_token');
    localStorage.removeItem('abixo_user');
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('abixo_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
