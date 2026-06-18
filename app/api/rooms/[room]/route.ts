import { NextRequest, NextResponse } from 'next/server';
import * as db from '@/lib/db';

// Next.js 15 made dynamic route params async — they must be awaited before use.
type RouteParams = { params: Promise<{ room: string }> };

// GET /api/rooms/[room] — fetch a room's saved content + file list (also auto-creates it).
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { room } = await params;
  const data = db.getRoom(decodeURIComponent(room));
  return NextResponse.json(data);
}

// PUT /api/rooms/[room] — fallback REST save path (the primary save path is the
// Socket.io "content-change" event in server.js; this exists so the editor still
// works to persist content even if a socket connection is unavailable).
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { room } = await params;
  const body = await req.json();
  const content = typeof body?.content === 'string' ? body.content : '';
  const data = db.saveRoomContent(decodeURIComponent(room), content);
  return NextResponse.json(data);
}
