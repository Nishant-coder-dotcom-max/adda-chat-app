import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { userAPI } from '../services/api';
import { WebSocketService } from '../services/websocket';

const AuthContext = createContext();
const TOKEN_KEY = 'token';

export const AuthProvider = ({ children }) => {
  const storedToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(storedToken);
  const [loading, setLoading] = useState(Boolean(storedToken));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get('/api/users/profile');
      setUser(response.data.data);
    } catch (error) {
      console.error('Failed to fetch user profile', error);
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id || !token) {
      return undefined;
    }

    const authHeaders = {
      Authorization: `Bearer ${token}`,
    };

    const setOnline = async () => {
      try {
        await userAPI.setUserOnline(user.id);
        WebSocketService.sendStatusUpdate({
          userId: user.id,
          userName: user.fullName,
          isOnline: true,
        });
      } catch (error) {
        console.error('Failed to set user online', error);
      }
    };

    const setOffline = () => {
      const url = `/api/users/${user.id}/offline`;
      try {
        fetch(url, {
          method: 'PUT',
          headers: authHeaders,
          keepalive: true,
        });
      } catch (error) {
        console.error('Failed to set user offline', error);
      }

      WebSocketService.sendStatusUpdate({
        userId: user.id,
        userName: user.fullName,
        isOnline: false,
      });
    };

    setOnline();
    window.addEventListener('beforeunload', setOffline);

    return () => {
      window.removeEventListener('beforeunload', setOffline);
    };
  }, [user, token]);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, ...userData } = response.data.data;
      setToken(token);
      setUser(userData);
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return response.data.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const register = async (fullName, email, password) => {
    try {
      const response = await axios.post('/api/auth/register', {
        fullName,
        email,
        password,
      });
      const { token, ...userData } = response.data.data;
      setToken(token);
      setUser(userData);
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return response.data.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const logout = async () => {
    if (user?.id && token) {
      try {
        await userAPI.setUserOffline(user.id);
      } catch (error) {
        console.error('Failed to set user offline', error);
      }

      WebSocketService.sendStatusUpdate({
        userId: user.id,
        userName: user.fullName,
        isOnline: false,
      });
    }

    setUser(null);
    setToken(null);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
