'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Stats } from '@/types';

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');
}

const EXAMPLE_ROOMS = ['study-notes', 'dsa', 'resume', 'project-alpha'];

export default function DashboardClient({
  initialStats,
}: {
  initialStats: Stats;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const stats = initialStats;

  const goToRoom = useCallback(
    (name: string) => {
      const slug = slugify(name);
      if (slug) router.push(`/${slug}`);
    },
    [router]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) goToRoom(query);
  }

  const statCards = useMemo(
    () => [
      { label: 'Rooms created', value: stats.totalRooms },
      { label: 'Files shared', value: stats.totalFiles },
      { label: 'Total views', value: stats.totalViews },
    ],
    [stats]
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 pb-24">
      {/* Hero: the signature path-prompt. This IS the product — type a path, land in it. */}
      <section className="pt-10 sm:pt-16 pb-10 text-center">
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-3">
          Type a path. Land in a room.
        </h1>
        <p className="text-secondary max-w-xl mx-auto mb-8" style={{ color: 'var(--text-secondary)' }}>
          No sign-up. Anyone with the same path lands in the same shared note, live.
        </p>

        <form onSubmit={handleSubmit} className="max-w-xl mx-auto">
          <div className="path-prompt px-5 py-4 text-lg sm:text-xl">
            <span style={{ color: 'var(--text-secondary)' }}>globalpad.app/</span>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="study-notes"
              className="flex-1 bg-transparent outline-none min-w-0"
              style={{ color: 'var(--text-primary)' }}
              aria-label="Room path"
            />
            <span className="path-caret" aria-hidden="true" />
            <button type="submit" className="btn-accent px-4 py-2 text-sm whitespace-nowrap">
              Enter ↵
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2 justify-center mt-4">
          {EXAMPLE_ROOMS.map((name) => (
            <button
              key={name}
              onClick={() => goToRoom(name)}
              className="btn-ghost text-sm font-mono px-3 py-1.5"
            >
              /{name}
            </button>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4 mb-10">
        {statCards.map((s) => (
          <div key={s.label} className="glass px-4 py-5 text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold">{s.value}</div>
            <div className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {s.label}
            </div>
          </div>
        ))}
      </section>

      {/* Privacy notice */}
      <section className="text-center py-6">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          🔒 Rooms are private by path — only people who know the exact URL can access them.
        </p>
      </section>
    </div>
  );
}
