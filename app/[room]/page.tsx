import * as db from '@/lib/db';
import RoomEditor from '@/components/RoomEditor';
import type { Room } from '@/types';

// Next.js 15: dynamic segment params arrive as a Promise and must be awaited.
export default async function RoomPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room: rawRoom } = await params;
  const roomName = decodeURIComponent(rawRoom);

  // Auto-creates the room on first visit — the core DONTPAD behavior — and
  // counts this load as a view.
  const room = db.getRoom(roomName) as Room;

  return (
    <RoomEditor
      roomName={room.name}
      initialContent={room.content}
      initialFiles={room.files}
    />
  );
}
