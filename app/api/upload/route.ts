import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import * as db from '@/lib/db';

// Runs on the Node.js runtime (not Edge) because it touches the filesystem.
export const runtime = 'nodejs';

const MAX_SIZE = 50 * 1024 * 1024; // 50MB, per the brief
const ALLOWED_EXT = new Set([
  '.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.zip', '.pptx',
]);

// POST /api/upload — multipart/form-data with fields: file, room
// Files are written to /public/uploads/<room>/ so they're served as static
// assets by Next with zero extra code. Swap this for an S3/Cloudinary SDK
// call later — addFile() below doesn't care where the URL points.
export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('file');
  const room = formData.get('room');

  if (!(file instanceof File) || typeof room !== 'string' || !room) {
    return NextResponse.json({ error: 'Missing file or room' }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'File exceeds the 50MB limit' }, { status: 413 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) {
    return NextResponse.json({ error: `File type "${ext}" is not allowed` }, { status: 415 });
  }

  const safeRoom = room.replace(/[^a-zA-Z0-9-_]/g, '');
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeRoom);
  fs.mkdirSync(uploadDir, { recursive: true });

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
  const filePath = path.join(uploadDir, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  const fileMeta = {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type || ext.replace('.', ''),
    size: file.size,
    url: `/uploads/${safeRoom}/${safeName}`,
    uploadedAt: new Date().toISOString(),
  };

  db.addFile(safeRoom, fileMeta);

  return NextResponse.json(fileMeta);
}
