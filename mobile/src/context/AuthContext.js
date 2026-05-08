import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('clinic').then(data => {
      if (data) setClinic(JSON.parse(data));
      setLoading(false);
    });
  }, []);

  const login = async (slug, email, password) => {
    const { data } = await api.post('/auth/login', { clinicSlug: slug, email, password });
    await AsyncStorage.setItem('token', data.token);
    await AsyncStorage.setItem('clinic', JSON.stringify(data));
    setClinic(data);
    return data;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'clinic']);
    setClinic(null);
  };

  return (
    <AuthContext.Provider value={{ clinic, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
