import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [clinic, setClinic] = useState(() => {
    const s = localStorage.getItem('clinic');
    return s ? JSON.parse(s) : null;
  });

  const login = async (slug, email, password) => {
    const { data } = await api.post('/auth/login', { clinicSlug: slug, email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('clinic', JSON.stringify(data));
    setClinic(data);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('token', data.token);
    localStorage.setItem('clinic', JSON.stringify(data));
    setClinic(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('clinic');
    setClinic(null);
  };

  return (
    <AuthContext.Provider value={{ clinic, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
