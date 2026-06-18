'use client';

export default function PresenceBadge({
  onlineCount,
  isTyping,
}: {
  onlineCount: number;
  isTyping: boolean;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex items-center gap-1.5">
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: onlineCount > 0 ? '#34d399' : 'var(--text-secondary)' }}
        />
        <span style={{ color: 'var(--text-secondary)' }}>
          {onlineCount} online
        </span>
      </div>
      {isTyping && (
        <span style={{ color: 'var(--accent)' }} className="animate-pulse">
          someone is typing…
        </span>
      )}
    </div>
  );
}
