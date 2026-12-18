import React from 'react';
import { getMoodMeta } from '../constants/moods';

export default function MoodBadge({ mood, size = 'md' }) {
  const meta = getMoodMeta(mood);
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs gap-1'
      : size === 'lg'
        ? 'px-4 py-1.5 text-sm gap-2'
        : 'px-3 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold border border-white/15 bg-gradient-to-r ${meta.gradient} text-slate-900 dark:text-white ${sizeClass}`}
    >
      <span>{meta.emoji}</span>
      <span>{meta.key}</span>
    </span>
  );
}
