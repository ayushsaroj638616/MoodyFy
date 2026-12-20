import React, { useEffect, useState } from 'react';
import { Download, FileAudio, FileCode2, ListMusic, Play, Plus, Sparkles, Trash2, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { ALL_MOOD_META, formatDuration } from '../constants/moods';
import { downloadPlaylistBundle, downloadSongOffline } from '../utils/downloadUtils';
import LoadingSpinner from '../components/LoadingSpinner';
import MoodBadge from '../components/MoodBadge';

export default function PlaylistsPage() {
  const { user } = useAuth();
  const { playSong } = usePlayer();
  const { showToast } = useToast();

  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newMoodTag, setNewMoodTag] = useState('Mixed');

  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/playlists');
      const list = data.playlists || [];
      setPlaylists(list);
      if (list.length > 0 && !selectedPlaylist) {
        setSelectedPlaylist(list[0]);
      }
    } catch {
      showToast('Failed to load playlists', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post('/playlists', {
        name: newName.trim(),
        description: newDesc.trim(),
        moodTag: newMoodTag,
      });
      setPlaylists((prev) => [data.playlist, ...prev]);
      setSelectedPlaylist(data.playlist);
      setNewName('');
      setNewDesc('');
      showToast('Playlist created!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create playlist', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleGenerateAiPlaylist = async () => {
    setGeneratingAi(true);
    try {
      const { data } = await api.post('/recommendations/ai-playlist', {
        mood: user?.currentMood || 'Neutral',
      });
      setPlaylists((prev) => [data.playlist, ...prev]);
      setSelectedPlaylist(data.playlist);
      showToast(`Generated "${data.playlist.name}"`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate AI playlist', 'error');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    try {
      await api.delete(`/playlists/${playlistId}`);
      const remaining = playlists.filter((p) => p._id !== playlistId);
      setPlaylists(remaining);
      if (selectedPlaylist?._id === playlistId) {
        setSelectedPlaylist(remaining[0] || null);
      }
      showToast('Playlist deleted', 'info');
    } catch {
      showToast('Failed to delete playlist', 'error');
    }
  };

  const handleRemoveSong = async (playlistId, songId) => {
    try {
      const { data } = await api.delete(`/playlists/${playlistId}/songs/${songId}`);
      setPlaylists((prev) => prev.map((p) => (p._id === playlistId ? data.playlist : p)));
      setSelectedPlaylist(data.playlist);
      showToast('Track removed from playlist', 'info');
    } catch {
      showToast('Failed to remove track', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading your playlists..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">My Playlists</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build custom collections or generate AI-curated playlists for your current mood.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiPlaylist}
          disabled={generatingAi}
          className="btn-primary"
        >
          <Sparkles className="h-4 w-4" />
          {generatingAi ? 'Generating...' : `Generate AI ${user?.currentMood || 'Mood'} Playlist`}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Create + List */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleCreatePlaylist} className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold">Create Custom Playlist</h2>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist name (e.g. Late Night Coding)"
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2 text-sm outline-none focus:border-violet-500"
            />
            <div className="flex gap-2">
              <select
                value={newMoodTag}
                onChange={(e) => setNewMoodTag(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121428] px-3 py-2 text-sm outline-none"
              >
                <option value="Mixed">Mood Tag: Mixed</option>
                {Object.keys(ALL_MOOD_META).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <button type="submit" disabled={creating || !newName.trim()} className="btn-primary">
                <Plus className="h-4 w-4" /> Create
              </button>
            </div>
          </form>

          <div className="glass-panel rounded-2xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-1">
              Your Library ({playlists.length})
            </h3>
            {playlists.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No playlists yet. Create one above or generate an AI playlist!
              </p>
            ) : (
              playlists.map((pl) => {
                const active = selectedPlaylist?._id === pl._id;
                return (
                  <div
                    key={pl._id}
                    onClick={() => setSelectedPlaylist(pl)}
                    className={`flex items-center justify-between gap-3 rounded-xl p-3 cursor-pointer border transition-all ${
                      active
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 flex items-center justify-center shrink-0">
                        <ListMusic className="h-5 w-5 text-violet-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold truncate">{pl.name}</p>
                          {pl.isAiGenerated && (
                            <span className="text-[10px] rounded-full bg-violet-500/20 text-violet-400 px-1.5 py-0.5 font-bold">
                              AI
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {(pl.songs || []).length} tracks · {pl.moodTag}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePlaylist(pl._id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete playlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Playlist Details */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
          {!selectedPlaylist ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Select a playlist from the left to view and play its tracks.
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-extrabold">{selectedPlaylist.name}</h2>
                    {selectedPlaylist.moodTag && selectedPlaylist.moodTag !== 'Mixed' && (
                      <MoodBadge mood={selectedPlaylist.moodTag} size="sm" />
                    )}
                  </div>
                  {selectedPlaylist.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{selectedPlaylist.description}</p>
                  )}
                </div>

                {selectedPlaylist.songs?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => playSong(selectedPlaylist.songs[0], selectedPlaylist.songs)}
                      className="btn-primary text-xs sm:text-sm"
                    >
                      <Play className="h-4 w-4" /> Play All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const file = downloadPlaylistBundle(selectedPlaylist, 'wav');
                        if (file) showToast(`Downloaded playlist mix "${file}"`, 'success');
                      }}
                      className="btn-secondary text-xs"
                      title="Download audio mixtape (.wav)"
                    >
                      <FileAudio className="h-3.5 w-3.5 text-cyan-400" /> Mix (.wav)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const file = downloadPlaylistBundle(selectedPlaylist, 'm3u');
                        if (file) showToast(`Downloaded playlist "${file}"`, 'success');
                      }}
                      className="btn-secondary text-xs"
                      title="Download standard player playlist (.m3u)"
                    >
                      <Download className="h-3.5 w-3.5 text-violet-400" /> .m3u
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const file = downloadPlaylistBundle(selectedPlaylist, 'json');
                        if (file) showToast(`Exported "${file}"`, 'info');
                      }}
                      className="btn-secondary text-xs"
                      title="Export JSON playlist backup"
                    >
                      <FileCode2 className="h-3.5 w-3.5" /> .json
                    </button>
                  </div>
                )}
              </div>

              {!selectedPlaylist.songs?.length ? (
                <p className="text-sm text-slate-500 py-10 text-center">
                  This playlist has no songs yet. Use the &ldquo;+&rdquo; icon on any song card to add tracks here.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedPlaylist.songs.map((song, idx) => (
                    <div
                      key={song._id}
                      onClick={() => playSong(song, selectedPlaylist.songs)}
                      className="flex items-center justify-between gap-3 rounded-xl p-2.5 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs text-slate-400 w-5">{idx + 1}</span>
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="h-11 w-11 rounded-lg object-cover shrink-0 bg-slate-800"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{song.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {song.artist} · {song.genre}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs tabular-nums text-slate-400">
                          {formatDuration(song.durationSeconds)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const name = downloadSongOffline(song);
                            if (name) showToast(`Downloaded "${name}"`, 'success');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 opacity-80 group-hover:opacity-100"
                          title="Download song (.wav)"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveSong(selectedPlaylist._id, song._id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 opacity-80 group-hover:opacity-100"
                          title="Remove from playlist"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
