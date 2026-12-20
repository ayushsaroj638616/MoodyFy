import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Disc3, Download, Filter, RefreshCw, Search, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ALL_MOOD_META, MUSIC_LANGUAGES } from '../constants/moods';
import { downloadPlaylistBundle } from '../utils/downloadUtils';
import SongCard from '../components/SongCard';
import LoadingSpinner from '../components/LoadingSpinner';

const LANGUAGES = ['All', ...MUSIC_LANGUAGES];
const PAGE_SIZE_OPTIONS = [24, 48, 72];

export default function RecommendationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialMood = searchParams.get('mood') || user?.currentMood || 'Neutral';

  const [mood, setMood] = useState(initialMood);
  const [searchText, setSearchText] = useState(initialQuery);
  const [language, setLanguage] = useState('All');
  const [genre, setGenre] = useState('All');
  const [browseAll, setBrowseAll] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [totalMatched, setTotalMatched] = useState(0);
  const [totalCatalog, setTotalCatalog] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [languageCounts, setLanguageCounts] = useState({});
  const [genresList, setGenresList] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);
  const [jumpPageInput, setJumpPageInput] = useState('');

  const loadSongs = useCallback(async () => {
    setLoading(true);
    try {
      if (searchText.trim() || browseAll) {
        const params = new URLSearchParams();
        if (searchText.trim()) params.set('q', searchText.trim());
        if (language !== 'All') params.set('language', language);
        if (genre !== 'All') params.set('genre', genre);
        params.set('page', String(page));
        params.set('limit', String(pageSize));
        const { data } = await api.get(`/songs?${params.toString()}`);
        setSongs(data.songs || []);
        setTotalMatched(data.total ?? (data.songs?.length || 0));
        setTotalCatalog(data.totalCatalog ?? (data.total || 0));
        setTotalPages(data.totalPages ?? 1);
        if (data.languageCounts) setLanguageCounts(data.languageCounts);
        if (data.genres) setGenresList(data.genres);
      } else {
        const params = new URLSearchParams();
        params.set('mood', mood);
        params.set('page', String(page));
        params.set('limit', String(pageSize));
        if (language !== 'All') params.set('language', language);
        if (genre !== 'All') params.set('genre', genre);
        const [recRes, catalogRes] = await Promise.all([
          api.get(`/recommendations?${params.toString()}`),
          genresList.length ? Promise.resolve(null) : api.get('/songs?limit=1'),
        ]);
        const rData = recRes.data;
        setSongs(rData.songs || []);
        setTotalMatched(rData.total ?? (rData.songs?.length || 0));
        setTotalCatalog(rData.totalCatalog ?? catalogRes?.data?.totalCatalog ?? (rData.total || 0));
        setTotalPages(rData.totalPages ?? 1);
        if (rData.languageCounts || catalogRes?.data?.languageCounts) {
          setLanguageCounts(rData.languageCounts || catalogRes.data.languageCounts);
        }
        if (rData.genres || catalogRes?.data?.genres) {
          setGenresList(rData.genres || catalogRes.data.genres);
        }
      }
    } catch {
      showToast('Could not fetch songs', 'error');
    } finally {
      setLoading(false);
    }
  }, [browseAll, genre, genresList.length, language, mood, page, pageSize, searchText, showToast]);

  useEffect(() => {
    loadSongs();
  }, [loadSongs]);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const m = searchParams.get('mood');
    if (q !== searchText) {
      setSearchText(q);
      setPage(1);
    }
    if (m && m !== mood) {
      setMood(m);
      setBrowseAll(false);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (searchText.trim()) next.set('q', searchText.trim());
    else next.delete('q');
    setSearchParams(next);
  };

  const goToPage = (nextPage) => {
    const target = Math.max(1, Math.min(totalPages, nextPage));
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateAiPlaylist = async () => {
    setCreatingPlaylist(true);
    try {
      const { data } = await api.post('/recommendations/ai-playlist', {
        mood,
        language: language !== 'All' ? language : '',
      });
      showToast(`Saved AI playlist "${data.playlist.name}"`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate AI playlist', 'error');
    } finally {
      setCreatingPlaylist(false);
    }
  };

  const handleSongUpdated = (songId, patch) => {
    setSongs((prev) => prev.map((s) => (s._id === songId ? { ...s, ...patch } : s)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              {searchText.trim()
                ? `Search Results for "${searchText}"`
                : browseAll
                ? 'Explore Full Catalog'
                : `Recommended Songs · ${mood}`}
            </h1>
            {totalCatalog > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
                <Disc3 className="h-3.5 w-3.5" />
                {totalCatalog.toLocaleString()} Songs Library
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {totalMatched > 0
              ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalMatched)} of ${totalMatched.toLocaleString()} matching tracks across Hindi, English, Punjabi, Haryanvi, Marathi, Devotional, Regional & Instrumental.`
              : 'Filter by mood, language (Hindi, English, Punjabi, Haryanvi, Marathi, Devotional, Regional), genre, or search any artist.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {songs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const name = downloadPlaylistBundle(
                  { name: `${mood} ${language} Mix (Page ${page})`, moodTag: mood, songs },
                  'm3u'
                );
                if (name) showToast(`Downloaded playlist "${name}"`, 'success');
              }}
              className="btn-secondary text-xs sm:text-sm"
              title="Download this song list as a .m3u playlist"
            >
              <Download className="h-4 w-4 text-cyan-400" />
              Download Mix
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setBrowseAll((prev) => !prev);
              setPage(1);
            }}
            className="btn-secondary text-xs sm:text-sm"
          >
            {browseAll ? 'AI Mood Ranking' : 'Browse Top Tracks'}
          </button>
          <button
            type="button"
            onClick={handleCreateAiPlaylist}
            disabled={creatingPlaylist}
            className="btn-primary"
          >
            <Sparkles className="h-4 w-4" />
            {creatingPlaylist ? 'Building Playlist...' : 'Save as AI Playlist'}
          </button>
        </div>
      </div>

      {/* Mood pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Object.values(ALL_MOOD_META).map((m) => {
          const active = mood === m.key && !searchText.trim() && !browseAll;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setSearchText('');
                setBrowseAll(false);
                setMood(m.key);
                setPage(1);
                setSearchParams({ mood: m.key });
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 border-transparent text-white shadow-md'
                  : 'border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:border-violet-500/40'
              }`}
            >
              <span>{m.emoji}</span>
              <span>{m.key}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Language pills with track counts */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {LANGUAGES.map((lang) => {
          const active = language === lang;
          const count = languageCounts[lang];
          return (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setLanguage(lang);
                setPage(1);
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all ${
                active
                  ? 'bg-violet-600/20 border-violet-500 text-violet-700 dark:text-violet-200'
                  : 'border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:border-violet-500/40'
              }`}
            >
              <span>{lang}</span>
              {typeof count === 'number' && (
                <span className="text-[11px] opacity-75">({count.toLocaleString()})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search + Filters */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            placeholder="Search 100 Million+ (100,010,850+) songs by title, artist, album, or language..."
            className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 pl-10 pr-4 py-2 text-sm outline-none focus:border-violet-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121428] px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by language"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                Language: {lang}
                {typeof languageCounts[lang] === 'number' ? ` (${languageCounts[lang].toLocaleString()})` : ''}
              </option>
            ))}
          </select>

          <select
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121428] px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by genre"
          >
            <option value="All">Genre: All</option>
            {genresList.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121428] px-3 py-2 text-xs font-medium outline-none"
            aria-label="Songs per page"
          >
            {PAGE_SIZE_OPTIONS.map((sz) => (
              <option key={sz} value={sz}>
                {sz} / page
              </option>
            ))}
          </select>

          <button type="button" onClick={loadSongs} className="btn-secondary py-2 px-3 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Results grid */}
      {loading ? (
        <LoadingSpinner label="Finding the best tracks for you..." />
      ) : songs.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-semibold">No songs matched these filters.</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing the search query or switching language/genre filters to All.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setLanguage('All');
              setGenre('All');
              setBrowseAll(false);
              setPage(1);
              setSearchParams({});
            }}
            className="btn-secondary text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {songs.map((song) => (
              <SongCard
                key={song._id}
                song={song}
                queueList={songs}
                currentMood={mood}
                onSongUpdated={handleSongUpdated}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Page <span className="font-semibold text-slate-900 dark:text-white">{page.toLocaleString()}</span> of{' '}
                <span className="font-semibold text-slate-900 dark:text-white">{totalPages.toLocaleString()}</span> ·{' '}
                {totalMatched.toLocaleString()} tracks matched
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const parsed = Number(jumpPageInput);
                    if (Number.isFinite(parsed) && parsed >= 1) {
                      goToPage(Math.floor(parsed));
                      setJumpPageInput('');
                    }
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={jumpPageInput}
                    onChange={(e) => setJumpPageInput(e.target.value)}
                    placeholder="Page #"
                    aria-label="Jump to page number"
                    className="w-24 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-2.5 py-1.5 text-xs outline-none focus:border-violet-500"
                  />
                  <button type="submit" className="btn-secondary py-1.5 px-2.5 text-xs">
                    Go
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => goToPage(1)}
                  disabled={page <= 1}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
                >
                  First
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(totalPages)}
                  disabled={page >= totalPages}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
