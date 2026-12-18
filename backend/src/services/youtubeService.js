import axios from 'axios';
import Song from '../models/Song.js';
import { getMoodProfile } from './recommendationEngine.js';

export async function searchYouTubeByMood({ mood, language = '', query = '', maxResults = 6 }) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return [];

  const profile = getMoodProfile(mood);
  const genreHint = profile.genres.slice(0, 2).join(' ');
  const langHint = language && language !== 'All' ? language : '';
  const searchQuery = query
    ? `${query} ${langHint} official audio`
    : `${mood} ${genreHint} ${langHint} songs official audio`;

  try {
    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: { part: 'snippet', q: searchQuery.trim(), type: 'video', videoCategoryId: '10', maxResults, key: apiKey },
      timeout: 5000,
    });

    const items = response.data?.items || [];
    const results = [];

    for (const item of items) {
      const videoId = item.id?.videoId;
      if (!videoId) continue;
      const rawTitle = item.snippet?.title || 'Unknown Track';
      const channel = item.snippet?.channelTitle || 'YouTube Music';
      const coverUrl =
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80';

      let song = await Song.findOne({ youtubeId: videoId });
      if (!song) {
        song = await Song.create({
          title: rawTitle.replace(/&amp;/g, '&').replace(/&#39;/g, "'").slice(0, 90),
          artist: channel.replace(' - Topic', ''),
          album: 'YouTube Discovery',
          moodTags: [mood],
          genres: profile.genres.slice(0, 2),
          language: ['English', 'Hindi', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional', 'Regional', 'Instrumental'].includes(language)
            ? language
            : 'English',
          tempo: Math.round((profile.targetTempo[0] + profile.targetTempo[1]) / 2),
          energy: profile.targetEnergy,
          valence: profile.targetValence,
          durationSeconds: 215,
          popularity: 82,
          coverUrl,
          youtubeId: videoId,
          source: 'youtube',
        });
      }
      results.push(song);
    }
    return results;
  } catch (error) {
    console.warn('YouTube API lookup skipped:', error.message);
    return [];
  }
}
