'use client';

import { useCallback, useRef, useState } from 'react';
import type { FileMeta } from '@/types';

const MAX_SIZE = 50 * 1024 * 1024;

export default function FileUpload({
  room,
  onUploaded,
}: {
  room: string;
  onUploaded: (file: FileMeta) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = useCallback(
    (file: File) => {
      setError(null);
      if (file.size > MAX_SIZE) {
        setError('That file is over the 50MB limit.');
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('room', room);

      // Plain fetch() has no upload-progress event, so XHR is used here
      // specifically to drive the progress bar the brief asks for.
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload');
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        setProgress(null);
        if (xhr.status >= 200 && xhr.status < 300) {
          onUploaded(JSON.parse(xhr.responseText));
        } else {
          try {
            setError(JSON.parse(xhr.responseText).error || 'Upload failed.');
          } catch {
            setError('Upload failed.');
          }
        }
      };
      xhr.onerror = () => {
        setProgress(null);
        setError('Upload failed — check your connection.');
      };
      setProgress(0);
      xhr.send(formData);
    },
    [room, onUploaded]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) upload(file);
        }}
        onClick={() => inputRef.current?.click()}
        className="glass px-4 py-6 text-center cursor-pointer transition-colors"
        style={{
          borderColor: dragOver ? 'var(--accent)' : undefined,
          borderStyle: dragOver ? 'dashed' : undefined,
        }}
      >
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Drag a file here, or click to browse
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
          PDF, DOCX, TXT, PPTX, ZIP, images — up to 50MB
        </p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.txt,.zip,.pptx,.png,.jpg,.jpeg,.gif,.webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = '';
          }}
        />
      </div>

      {progress !== null && (
        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-strong)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, background: 'var(--accent)' }}
          />
        </div>
      )}

      {error && (
        <p className="text-sm mt-2" style={{ color: 'var(--danger)' }}>
          {error}
        </p>
      )}
    </div>
  );
}
