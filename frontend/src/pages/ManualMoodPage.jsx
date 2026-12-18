import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MANUAL_MOOD_CARDS } from '../constants/moods';
import SongCard from '../components/SongCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ManualMoodPage() {
  const { user, updateUserMood } = useAuth();
  const { showToast } = useToast();

  const [selectedMood, setSelectedMood] = useState(user?.currentMood || '');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);

  const handleSelectMood = async (moodKey) => {
    setSelectedMood(moodKey);
    setLoading(true);
    try {
      const { data } = await api.post('/moods/manual', {
        mood: moodKey,
        note,
      });
      updateUserMood(data.mood);
      setActiveProfile(data.profile);
      setRecommendations(data.recommendations || []);
      showToast(`Mood updated to ${data.mood}! Curating songs...`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to set mood', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSongUpdate = (songId, patch) => {
    setRecommendations((prev) => prev.map((s) => (s._id === songId ? { ...s, ...patch } : s)));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Manual Mood Selection</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Prefer not to use the webcam? Tap the mood card that matches your moment.
        </p>
      </div>

      {/* Optional mood context note */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <input
          type="text"
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note for your mood journal (e.g., studying for exams, evening walk)..."
          className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
        />
        <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
          Saved automatically when you tap a card
        </span>
      </div>

      {/* 8 Mood Emoji Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MANUAL_MOOD_CARDS.map((card, index) => {
          const isSelected = selectedMood === card.key;
          return (
            <motion.button
              key={card.key}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              whileHover={{ y: -4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectMood(card.key)}
              className={`relative text-left rounded-2xl p-5 border transition-all bg-gradient-to-br ${card.gradient} ${
                isSelected
                  ? 'border-violet-500 ring-2 ring-violet-500 shadow-glow'
                  : `${card.border} hover:border-violet-400`
              }`}
            >
              {isSelected && (
                <span className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full bg-violet-600 text-white flex items-center justify-center">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
              <div className="text-4xl mb-3">{card.emoji}</div>
              <h3 className="font-display text-lg font-bold">{card.key}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {card.tagline}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {card.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full bg-black/10 dark:bg-white/10 px-2 py-0.5 text-[11px] font-medium"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Recommendations output */}
      {loading && <LoadingSpinner label={`Tuning recommendations for ${selectedMood}...`} />}

      {!loading && recommendations.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-400" />
                Curated for {activeProfile?.emoji} {activeProfile?.key || selectedMood}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tempo range: {activeProfile?.tempoRange?.join('–')} BPM · {activeProfile?.genres?.join(', ')}
              </p>
            </div>
            <Link
              to={`/recommendations?mood=${encodeURIComponent(selectedMood)}`}
              className="btn-secondary text-xs"
            >
              Open Full Recommendations
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendations.slice(0, 8).map((song) => (
              <SongCard
                key={song._id}
                song={song}
                queueList={recommendations}
                currentMood={selectedMood}
                onSongUpdated={handleSongUpdate}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
