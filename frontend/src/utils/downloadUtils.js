// Offline audio WAV synthesizer & playlist exporter (M3U / JSON / WAV mixtape)
// Generates real playable RIFF/WAVE audio tracks in-browser matched to track mood & BPM.

const DOWNLOADS_KEY = 'moodify_downloads_v1';

const MOOD_SCALES = {
  Happy: [261.63, 329.63, 392.0, 493.88, 523.25],
  Sad: [220.0, 261.63, 311.13, 392.0, 440.0],
  Romantic: [246.94, 311.13, 369.99, 440.0, 493.88],
  Energetic: [293.66, 369.99, 440.0, 523.25, 587.33],
  Relaxed: [196.0, 246.94, 293.66, 369.99, 392.0],
  Angry: [174.61, 220.0, 261.63, 329.63, 349.23],
  Motivated: [293.66, 369.99, 440.0, 554.37, 587.33],
  Focused: [220.0, 277.18, 329.63, 415.3, 440.0],
  Neutral: [220.0, 261.63, 329.63, 392.0, 440.0],
  Surprise: [277.18, 349.23, 415.3, 523.25, 554.37],
  Fear: [196.0, 233.08, 293.66, 349.23, 392.0],
  Disgust: [207.65, 261.63, 311.13, 392.0, 415.3],
};

function sanitizeFilename(name = 'moodify-track') {
  return String(name)
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90) || 'moodify-track';
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function getDownloadedIds() {
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isSongDownloaded(songId) {
  return getDownloadedIds().includes(String(songId));
}

function markSongDownloaded(songId) {
  try {
    const existing = new Set(getDownloadedIds());
    existing.add(String(songId));
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(Array.from(existing).slice(-500)));
  } catch {
    // ignore storage quota limits
  }
}

/**
 * Encodes floating-point PCM sample array (-1..1) into a standard 16-bit RIFF/WAVE Blob.
 */
export function encodePcmSamplesToWavBlob(samples, sampleRate = 22050) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (PCM)
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, 1, true); // NumChannels = 1 (Mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Synthesizes an ambient harmonic .wav track preview tailored to one or more songs' mood, BPM, and energy.
 */
export function synthesizeTracksToWavBlob(songsInput, secondsPerTrack = 12) {
  const tracks = Array.isArray(songsInput) && songsInput.length ? songsInput : [songsInput];
  const sampleRate = 22050;
  const totalSec = Math.min(28, tracks.length * secondsPerTrack);
  const segLen = Math.floor((totalSec * sampleRate) / tracks.length);
  const samples = new Float32Array(segLen * tracks.length);

  tracks.forEach((song, trackIdx) => {
    const moodKey = song?.moodTags?.[0] || 'Neutral';
    const scale = MOOD_SCALES[moodKey] || MOOD_SCALES.Neutral;
    const bpm = Math.max(58, Math.min(150, Number(song?.tempo || 96)));
    const energy = Math.max(0.2, Math.min(0.95, Number(song?.energy || 0.55)));
    const stepSamples = Math.max(1, Math.floor((60 / bpm) * sampleRate * 0.5));
    const seedOffset = String(song?._id || song?.title || '').length % scale.length;

    const baseOffset = trackIdx * segLen;
    for (let i = 0; i < segLen; i += 1) {
      const t = i / sampleRate;
      const stepIdx = Math.floor(i / stepSamples);
      const localStepT = (i % stepSamples) / stepSamples;

      // Chord root + soft pad fifth
      const rootFreq = scale[0] * 0.5;
      const fifthFreq = scale[2] * 0.5;
      const arpFreq = scale[(stepIdx + seedOffset) % scale.length];

      // Pluck envelope on each beat subdivision
      const env = Math.exp(-localStepT * (2.6 + energy * 1.4));
      const pad = 0.22 * Math.sin(2 * Math.PI * rootFreq * t) + 0.14 * Math.sin(2 * Math.PI * fifthFreq * t);
      const lead = (0.28 + energy * 0.14) * env * Math.sin(2 * Math.PI * arpFreq * t);
      const overtone = 0.08 * env * Math.sin(4 * Math.PI * arpFreq * t);

      // Gentle edge fade per segment
      const fadeSamples = Math.min(segLen * 0.12, sampleRate * 0.8);
      let gain = 1;
      if (i < fadeSamples) gain = i / fadeSamples;
      else if (i > segLen - fadeSamples) gain = (segLen - i) / fadeSamples;

      samples[baseOffset + i] = (pad + lead + overtone) * gain * 0.85;
    }
  });

  return encodePcmSamplesToWavBlob(samples, sampleRate);
}

/**
 * Downloads a single song as a playable .wav audio file and records it in offline history.
 */
export function downloadSongOffline(song) {
  if (!song) return null;
  const blob = synthesizeTracksToWavBlob([song], 14);
  const safeBase = sanitizeFilename(`${song.artist || 'Moodify'} - ${song.title || 'Track'}`);
  triggerBlobDownload(blob, `${safeBase}.wav`);
  markSongDownloaded(song._id);
  return `${safeBase}.wav`;
}

/**
 * Downloads a playlist or queue in the selected format: 'wav' (mixtape audio), 'm3u' (player playlist), or 'json'.
 */
export function downloadPlaylistBundle(playlist, format = 'm3u') {
  if (!playlist) return null;
  const tracks = playlist.songs || [];
  const baseName = sanitizeFilename(playlist.name || 'Moodify Playlist');

  if (format === 'wav') {
    const sampleTracks = tracks.slice(0, 6);
    const secs = sampleTracks.length > 0 ? Math.max(4, Math.floor(24 / sampleTracks.length)) : 12;
    const blob = synthesizeTracksToWavBlob(sampleTracks, secs);
    triggerBlobDownload(blob, `${baseName} (Moodify Mix).wav`);
    sampleTracks.forEach((s) => s?._id && markSongDownloaded(s._id));
    return `${baseName} (Moodify Mix).wav`;
  }

  if (format === 'json') {
    const payload = {
      name: playlist.name,
      description: playlist.description || '',
      moodTag: playlist.moodTag || 'Mixed',
      exportedAt: new Date().toISOString(),
      trackCount: tracks.length,
      tracks: tracks.map((s) => ({
        id: s._id,
        title: s.title,
        artist: s.artist,
        album: s.album,
        language: s.language,
        genres: s.genres,
        tempo: s.tempo,
        durationSeconds: s.durationSeconds,
        youtubeUrl: s.youtubeId ? `https://www.youtube.com/watch?v=${s.youtubeId}` : '',
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `${baseName}.json`);
    return `${baseName}.json`;
  }

  // Standard M3U extended playlist format
  const lines = ['#EXTM3U', `#PLAYLIST:${playlist.name || 'Moodify Playlist'}`];
  tracks.forEach((s) => {
    const dur = Math.round(s.durationSeconds || 200);
    lines.push(`#EXTINF:${dur},${s.artist || 'Moodify'} - ${s.title || 'Track'} [${s.language || 'Music'}]`);
    lines.push(s.youtubeId ? `https://www.youtube.com/watch?v=${s.youtubeId}` : `moodify://track/${s._id}`);
  });
  const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl;charset=utf-8' });
  triggerBlobDownload(blob, `${baseName}.m3u`);
  return `${baseName}.m3u`;
}
