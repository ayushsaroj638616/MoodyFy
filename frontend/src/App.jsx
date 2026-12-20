import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import SnowfallOverlay from './components/SnowfallOverlay';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import EmotionDetectionPage from './pages/EmotionDetectionPage';
import ManualMoodPage from './pages/ManualMoodPage';
import RecommendationsPage from './pages/RecommendationsPage';
import MusicPlayerPage from './pages/MusicPlayerPage';
import PlaylistsPage from './pages/PlaylistsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <PlayerProvider>
            <BrowserRouter>
              <SnowfallOverlay />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Navigate to="/dashboard" replace />} />
                <Route path="/register" element={<Navigate to="/dashboard" replace />} />
                <Route path="/forgot-password" element={<Navigate to="/dashboard" replace />} />
                <Route path="/reset-password/:token" element={<Navigate to="/dashboard" replace />} />

                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/detect" element={<EmotionDetectionPage />} />
                  <Route path="/moods" element={<ManualMoodPage />} />
                  <Route path="/recommendations" element={<RecommendationsPage />} />
                  <Route path="/player" element={<MusicPlayerPage />} />
                  <Route path="/playlists" element={<PlaylistsPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/profile" element={<ProfileSettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </PlayerProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
