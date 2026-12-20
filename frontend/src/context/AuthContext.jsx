import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const initGuestSession = useCallback(async () => {
    try {
      const { data } = await api.post('/auth/guest');
      if (data?.token) {
        localStorage.setItem('moodify_token', data.token);
      }
      setUser(data.user);
      setPreferences(data.preferences);
      if (data.preferences?.theme) {
        setTheme(data.preferences.theme);
      }
    } catch {
      const fallbackUser = {
        id: 'usr_guest_default',
        name: 'Moodify Listener',
        email: 'guest@moodify.local',
        currentMood: 'Neutral',
      };
      const fallbackPrefs = {
        preferredLanguages: ['Hindi', 'English', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional'],
        preferredGenres: ['Pop', 'Bollywood', 'Punjabi', 'Lo-fi', 'Indie'],
        saveWebcamSnapshots: false,
        theme: 'snowy',
      };
      localStorage.setItem('moodify_token', 'local_usr_guest_default');
      setUser(fallbackUser);
      setPreferences(fallbackPrefs);
    }
  }, [setTheme]);

  const fetchCurrentUser = useCallback(async () => {
    const token = localStorage.getItem('moodify_token');
    if (!token) {
      await initGuestSession();
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setPreferences(data.preferences);
      if (data.preferences?.theme) {
        setTheme(data.preferences.theme);
      }
    } catch {
      localStorage.removeItem('moodify_token');
      await initGuestSession();
    } finally {
      setLoading(false);
    }
  }, [initGuestSession, setTheme]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('moodify_token', data.token);
    setUser(data.user);
    setPreferences(data.preferences);
    if (data.preferences?.theme) {
      setTheme(data.preferences.theme);
    }
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('moodify_token', data.token);
    setUser(data.user);
    setPreferences(data.preferences);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('moodify_token');
    initGuestSession();
  };

  const updateUserMood = (mood) => {
    setUser((prev) => (prev ? { ...prev, currentMood: mood, lastMoodUpdatedAt: new Date().toISOString() } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        loading,
        isAuthenticated: Boolean(user),
        setUser,
        setPreferences,
        updateUserMood,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
