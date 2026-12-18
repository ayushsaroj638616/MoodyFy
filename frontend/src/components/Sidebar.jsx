import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Camera,
  Disc3,
  LayoutDashboard,
  ListMusic,
  LogOut,
  Music,
  Settings,
  Smile,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/detect', label: 'AI Face Scan', icon: Camera },
  { to: '/moods', label: 'Pick Mood', icon: Smile },
  { to: '/recommendations', label: 'Discover Songs', icon: Sparkles },
  { to: '/player', label: 'Music Player', icon: Disc3 },
  { to: '/playlists', label: 'My Playlists', icon: ListMusic },
  { to: '/analytics', label: 'Mood Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile & Privacy', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-6 pt-1">
          <NavLink to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Music className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-extrabold tracking-tight gradient-text">
                Moodify
              </span>
              <p className="text-[10px] uppercase tracking-widest text-slate-400">AI Music AI</p>
            </div>
          </NavLink>
          {mobileOpen && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-md shadow-violet-600/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
        <button
          type="button"
          onClick={() => {
            navigate('/profile');
            onClose?.();
          }}
          className="w-full flex items-center gap-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 p-2.5 text-left transition-colors"
        >
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'M'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{user?.name || 'Moodify Listener'}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Instant Studio · No Sign-In</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0b0d1b]/85 backdrop-blur-xl">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 w-68 max-w-[80vw] h-full bg-white dark:bg-[#0b0d1b] border-r border-slate-200 dark:border-white/10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
