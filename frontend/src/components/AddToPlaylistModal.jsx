import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, ListMusic, Check } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AddToPlaylistModal({ song, isOpen, onClose }) {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creating, setCreating] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    api
      .get('/playlists')
      .then((res) => {
        if (active) setPlaylists(res.data.playlists || []);
      })
      .catch(() => {
        if (active) showToast('Could not load playlists', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, showToast]);

  const handleAdd = async (playlistId) => {
    try {
      const { data } = await api.post(`/playlists/${playlistId}/songs`, { songId: song._id });
      setPlaylists((prev) => prev.map((p) => (p._id === playlistId ? data.playlist : p)));
      showToast(data.message || 'Added to playlist', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add song', 'error');
    }
  };

  const handleCreateAndAdd = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post('/playlists', {
        name: newPlaylistName.trim(),
        moodTag: song?.moodTags?.[0] || 'Mixed',
        songs: [song._id],
      });
      setPlaylists((prev) => [data.playlist, ...prev]);
      setNewPlaylistName('');
      showToast(`Created "${data.playlist.name}" with song!`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create playlist', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && song && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121428] border border-slate-200 dark:border-white/15 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold font-display">Add to Playlist</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[280px]">
                  {song.title} — {song.artist}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAndAdd} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
              />
              <button type="submit" disabled={creating || !newPlaylistName.trim()} className="btn-primary px-3.5 py-2">
                <Plus className="h-4 w-4" />
                Create
              </button>
            </form>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {loading ? (
                <p className="text-sm text-slate-500 text-center py-6">Loading playlists...</p>
              ) : playlists.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  No playlists yet. Create your first one above!
                </p>
              ) : (
                playlists.map((pl) => {
                  const alreadyIn = (pl.songs || []).some((s) => (s._id || s) === song._id);
                  return (
                    <button
                      key={pl._id}
                      type="button"
                      onClick={() => handleAdd(pl._id)}
                      className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left border border-slate-200 dark:border-white/10 hover:border-violet-500/50 hover:bg-violet-500/5 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-600/30 to-blue-600/30 flex items-center justify-center shrink-0">
                          <ListMusic className="h-4 w-4 text-violet-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{pl.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {(pl.songs || []).length} tracks
                          </p>
                        </div>
                      </div>
                      {alreadyIn ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                          <Check className="h-4 w-4" /> Added
                        </span>
                      ) : (
                        <Plus className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
