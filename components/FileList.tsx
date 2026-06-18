'use client';

import type { FileMeta } from '@/types';

function iconFor(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return '🖼';
  if (ext === 'pdf') return '📄';
  if (ext === 'docx') return '📝';
  if (ext === 'pptx') return '📊';
  if (ext === 'zip') return '🗜';
  return '📁';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileList({ files }: { files: FileMeta[] }) {
  if (files.length === 0) {
    return (
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        No files yet in this room.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li
          key={f.id}
          className="glass flex items-center justify-between gap-3 px-3 py-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-lg shrink-0">{iconFor(f.name)}</span>
            <div className="min-w-0">
              <div className="text-sm truncate">{f.name}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {formatSize(f.size)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {f.type.startsWith('image/') || f.name.toLowerCase().endsWith('.pdf') ? (
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs px-2.5 py-1.5"
              >
                Preview
              </a>
            ) : null}
            <a href={f.url} download={f.name} className="btn-ghost text-xs px-2.5 py-1.5">
              Download
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
