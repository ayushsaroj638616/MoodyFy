import React, { useEffect, useState } from 'react';
import { Save, ShieldAlert, Trash2, User } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { MUSIC_LANGUAGES } from '../constants/moods';
import LoadingSpinner from '../components/LoadingSpinner';

const LANGUAGE_CHOICES = MUSIC_LANGUAGES;
const GENRE_CHOICES = [
  'Pop',
  'Bollywood',
  'Punjabi',
  'Haryanvi',
  'Marathi',
  'Devotional',
  'Lo-fi',
  'Acoustic',
  'Romantic',
  'EDM',
  'Rock',
  'Classical',
  'Instrumental',
  'Indie',
  'Hip-Hop',
  'Ambient',
];

export default function ProfileSettingsPage() {
  const { user, setUser, setPreferences, updateUserMood } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [preferredLanguages, setPreferredLanguages] = useState(['English', 'Hindi']);
  const [preferredGenres, setPreferredGenres] = useState(['Pop', 'Lo-fi']);
  const [saveWebcamSnapshots, setSaveWebcamSnapshots] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(theme);

  useEffect(() => {
    let active = true;
    api
      .get('/users/profile')
      .then(({ data }) => {
        if (!active) return;
        setName(data.user.name || '');
        setBio(data.user.bio || '');
        setPreferredLanguages(data.preferences?.preferredLanguages || ['English', 'Hindi']);
        setPreferredGenres(data.preferences?.preferredGenres || ['Pop', 'Lo-fi']);
        setSaveWebcamSnapshots(Boolean(data.preferences?.saveWebcamSnapshots));
        setSelectedTheme(data.preferences?.theme || theme);
      })
      .catch(() => showToast('Failed to load profile settings', 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast, theme]);

  const toggleItem = (list, setList, value, minOne = false) => {
    if (list.includes(value)) {
      if (minOne && list.length <= 1) return;
      setList(list.filter((i) => i !== value));
    } else {
      setList([...list, value]);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name,
        bio,
        preferredLanguages,
        preferredGenres,
        saveWebcamSnapshots,
        theme: selectedTheme,
      });
      setUser(data.user);
      setPreferences(data.preferences);
      setTheme(selectedTheme);
      showToast('Profile and preferences saved!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteData = async (scope, confirmText) => {
    if (!window.confirm(confirmText)) return;
    try {
      const { data } = await api.delete('/users/data', { data: { scope } });
      showToast(data.message, 'success');
      if (scope === 'all_activity' || scope === 'mood_history') {
        updateUserMood('Neutral');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Profile, Preferences & Privacy</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your language preferences, theme, password, and personal data controls.
        </p>
      </div>

      {/* Profile + Music Preferences */}
      <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
            {user?.name?.charAt(0)?.toUpperCase() || <User className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">Account & Music Preferences</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Appearance Theme
            </label>
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121428] px-4 py-2.5 text-sm outline-none"
            >
              <option value="snowy">Snowy Winter Mode (Frosted Ice)</option>
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Bio
          </label>
          <textarea
            rows={2}
            maxLength={240}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell Moodify about your musical taste..."
            className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Music Languages
          </label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_CHOICES.map((lang) => {
              const active = preferredLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleItem(preferredLanguages, setPreferredLanguages, lang, true)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Favourite Genres
          </label>
          <div className="flex flex-wrap gap-2">
            {GENRE_CHOICES.map((g) => {
              const active = preferredGenres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleItem(preferredGenres, setPreferredGenres, g)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-white/10 p-3.5 cursor-pointer">
          <input
            type="checkbox"
            checked={saveWebcamSnapshots}
            onChange={(e) => setSaveWebcamSnapshots(e.target.checked)}
            className="mt-1 accent-violet-500"
          />
          <div>
            <p className="text-sm font-semibold">Allow optional webcam snapshot opt-in</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Disabled by default. Facial images are never stored unless you enable this setting AND confirm on scan.
            </p>
          </div>
        </label>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Privacy & Data Deletion */}
      <div className="glass-panel rounded-3xl p-6 space-y-4 border-rose-500/30">
        <h2 className="font-display text-lg font-bold flex items-center gap-2 text-rose-400">
          <ShieldAlert className="h-5 w-5" /> Privacy & Data Controls
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Moodify runs without mandatory accounts — your preferences, emotional logs, and listening history stay under your control.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              handleDeleteData('mood_history', 'Delete all your mood detection history permanently?')
            }
            className="btn-secondary text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Mood History
          </button>

          <button
            type="button"
            onClick={() =>
              handleDeleteData('listening_history', 'Delete all listening history records?')
            }
            className="btn-secondary text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Listening History
          </button>

          <button
            type="button"
            onClick={() =>
              handleDeleteData('all_activity', 'Clear all mood logs, listening history, and feedback?')
            }
            className="btn-secondary text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset All Activity
          </button>
        </div>
      </div>
    </div>
  );
}
