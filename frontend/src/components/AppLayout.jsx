import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MiniPlayer from './MiniPlayer';
import { usePlayer } from '../context/PlayerContext';

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentSong } = usePlayer();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070812] [.snowy_&]:bg-transparent text-slate-900 dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onMenuClick={() => setMobileMenuOpen(true)} />
        <main className={`flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto ${currentSong ? 'pb-28' : 'pb-10'}`}>
          <Outlet />
        </main>
      </div>

      <MiniPlayer />
    </div>
  );
}
