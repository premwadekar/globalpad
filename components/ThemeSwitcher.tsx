'use client';

import { useTheme } from './ThemeProvider';
import type { Theme } from '@/types';

const THEMES: { id: Theme; label: string; swatch: string }[] = [
  { id: 'dark', label: 'Dark', swatch: '#22d3ee' },
  { id: 'light', label: 'Light', swatch: '#6366f1' },
  { id: 'cyberpunk', label: 'Cyberpunk', swatch: '#ff2cdf' },
  { id: 'minimal', label: 'Minimal', swatch: '#18181b' },
];

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-1 glass rounded-full p-1">
      {THEMES.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          title={t.label}
          aria-label={`Switch to ${t.label} theme`}
          aria-pressed={theme === t.id}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-transform"
          style={{
            outline: theme === t.id ? `2px solid ${t.swatch}` : 'none',
            outlineOffset: '2px',
          }}
        >
          <span
            className="block w-3.5 h-3.5 rounded-full"
            style={{ background: t.swatch }}
          />
        </button>
      ))}
    </div>
  );
}
