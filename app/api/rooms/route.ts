import { NextRequest, NextResponse } from 'next/server';
import * as db from '@/lib/db';

// GET /api/rooms?q=searchterm
// Powers the dashboard's "Recent Notes" grid and the live search bar.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || '';
  const rooms = db.searchRooms(q);
  const stats = db.getStats();
  return NextResponse.json({ rooms, stats });
}
