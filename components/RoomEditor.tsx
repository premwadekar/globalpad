'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { getSocket } from '@/lib/socketClient';
import { renderMarkdown } from '@/lib/markdown';
import Toolbar from './Toolbar';
import PresenceBadge from './PresenceBadge';
import FileUpload from './FileUpload';
import FileList from './FileList';
import type { FileMeta } from '@/types';

type SyncStatus = 'synced' | 'saving';
type Tab = 'write' | 'preview';

export default function RoomEditor({
  roomName,
  initialContent,
  initialFiles,
}: {
  roomName: string;
  initialContent: string;
  initialFiles: FileMeta[];
}) {
  const [content, setContent] = useState(initialContent);
  const [files, setFiles] = useState<FileMeta[]>(initialFiles);
  const [tab, setTab] = useState<Tab>('write');
  const [onlineCount, setOnlineCount] = useState(1);
  const [isTyping, setIsTyping] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Socket lifecycle ----------------------------------------------------
  useEffect(() => {
    const socket = getSocket();
    socket.emit('join-room', roomName);

    // Remote edit from another tab/user in this room — adopt it directly.
    // (See server.js header comment: this is last-write-wins, not OT/CRDT.)
    socket.on('content-change', (incoming: string) => {
      setContent(incoming);
    });
    socket.on('presence', (count: number) => setOnlineCount(Math.max(count, 1)));
    socket.on('typing', () => {
      setIsTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1500);
    });
    socket.on('synced', () => setSyncStatus('synced'));

    return () => {
      socket.off('content-change');
      socket.off('presence');
      socket.off('typing');
      socket.off('synced');
    };
  }, [roomName]);

  // --- Editing ---------------------------------------------------------------
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setContent(value);
    setSyncStatus('saving');
    const socket = getSocket();
    socket.emit('content-change', { room: roomName, content: value });
    socket.emit('typing', roomName);
  }

  const updateContent = useCallback(
    (value: string) => {
      setContent(value);
      setSyncStatus('saving');
      const socket = getSocket();
      socket.emit('content-change', { room: roomName, content: value });
    },
    [roomName]
  );

  // --- Markdown toolbar helpers ----------------------------------------------
  function wrapSelection(before: string, after: string = before) {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart, selectionEnd, value } = ta;
    const selected = value.slice(selectionStart, selectionEnd);
    const next = value.slice(0, selectionStart) + before + selected + after + value.slice(selectionEnd);
    updateContent(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.selectionStart = selectionStart + before.length;
      ta.selectionEnd = selectionStart + before.length + selected.length;
    });
  }

  function prefixLines(prefix: string) {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart, selectionEnd, value } = ta;
    const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
    const nextBreak = value.indexOf('\n', selectionEnd);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const block = value.slice(lineStart, lineEnd);
    const prefixed = block
      .split('\n')
      .map((l) => prefix + l)
      .join('\n');
    const next = value.slice(0, lineStart) + prefixed + value.slice(lineEnd);
    updateContent(next);
    requestAnimationFrame(() => ta.focus());
  }

  const toolbarActions = [
    { label: 'B', title: 'Bold', onClick: () => wrapSelection('**') },
    { label: 'I', title: 'Italic', onClick: () => wrapSelection('*') },
    { label: 'U', title: 'Underline', onClick: () => wrapSelection('<u>', '</u>') },
    { label: 'H1', title: 'Heading 1', onClick: () => prefixLines('# ') },
    { label: 'H2', title: 'Heading 2', onClick: () => prefixLines('## ') },
    { label: '•—', title: 'Bullet list', onClick: () => prefixLines('- ') },
    { label: '1.', title: 'Numbered list', onClick: () => prefixLines('1. ') },
    { label: '☑', title: 'Checklist', onClick: () => prefixLines('- [ ] ') },
    { label: '</>', title: 'Code block', onClick: () => wrapSelection('\n```\n', '\n```\n') },
    { label: '🔗', title: 'Link', onClick: () => wrapSelection('[', '](https://)') },
  ];

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6">
      {/* Room header: breadcrumb echoes the dashboard's path-prompt motif */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 font-mono text-sm sm:text-base">
          <Link href="/" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
            globalpad
          </Link>
          <span style={{ color: 'var(--text-secondary)' }}>/</span>
          <span style={{ color: 'var(--accent)' }}>{roomName}</span>
        </div>
        <div className="flex items-center gap-3">
          <PresenceBadge onlineCount={onlineCount} isTyping={isTyping} />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {syncStatus === 'saving' ? 'Saving…' : 'Synced'}
          </span>
          <button onClick={copyLink} className="btn-ghost text-xs px-3 py-1.5">
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-4">
        {/* Editor pane */}
        <div className="glass-strong p-3 sm:p-4 flex flex-col min-h-[60vh]">
          <div className="flex items-center justify-between mb-2">
            <Toolbar actions={toolbarActions} />
            <div className="flex gap-1 ml-2 shrink-0">
              {(['write', 'preview'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="text-xs px-3 py-1.5 rounded-full capitalize"
                  style={{
                    background: tab === t ? 'var(--accent)' : 'transparent',
                    color: tab === t ? 'var(--bg-solid)' : 'var(--text-secondary)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {tab === 'write' ? (
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleChange}
              placeholder="Start typing — everyone with this link sees it live…"
              className="flex-1 w-full bg-transparent outline-none resize-none font-mono text-sm leading-relaxed scrollbar-thin"
              spellCheck={false}
            />
          ) : (
            <div
              className="markdown-body flex-1 overflow-y-auto scrollbar-thin"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          )}
        </div>

        {/* Sidebar: files */}
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="font-display font-semibold text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
              FILES
            </h3>
            <FileUpload room={roomName} onUploaded={(f) => setFiles((prev) => [...prev, f])} />
          </div>
          <FileList files={files} />
        </div>
      </div>
    </div>
  );
}
