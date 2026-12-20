import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, Snowflake, Sun, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MoodBadge from './MoodBadge';

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/recommendations?q=${encodeURIComponent(q)}` : '/recommendations');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/10 [.snowy_&]:border-sky-200/20 bg-white/80 dark:bg-[#090b16]/80 [.snowy_&]:bg-[#081931]/75 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, or genres..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 pl-10 pr-4 py-2 text-sm outline-none focus:border-violet-500 transition-colors"
            />
          </form>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Mood:</span>
            <MoodBadge mood={user?.currentMood || 'Neutral'} size="sm" />
          </div>

          <button
            onClick={() => navigate('/detect')}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-violet-600/15 border border-violet-500/30 px-3 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 hover:bg-violet-600/25 transition-colors"
          >
            <Camera className="h-3.5 w-3.5" />
            Scan Mood
          </button>

          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 [.snowy_&]:border-sky-300/30 [.snowy_&]:bg-sky-400/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-xs font-semibold"
            title={`Theme: ${theme} (click to switch Snowy / Dark / Light)`}
            aria-label="Toggle theme"
          >
            {theme === 'snowy' ? (
              <>
                <Snowflake className="h-4 w-4 text-sky-300 animate-spin" style={{ animationDuration: '9s' }} />
                <span className="hidden sm:inline text-sky-200">Snowy</span>
              </>
            ) : theme === 'dark' ? (
              <>
                <Moon className="h-4 w-4 text-violet-400" />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-amber-500" />
                <span className="hidden sm:inline text-slate-700">Light</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
