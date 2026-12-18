import React from 'react';

export default function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  const dims = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-12 w-12' : 'h-8 w-8';
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6">
      <div className="relative">
        <div className={`${dims} rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin`} />
      </div>
      {label && <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{label}</p>}
    </div>
  );
}
