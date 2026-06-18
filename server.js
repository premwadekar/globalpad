/**
 * server.js
 * ---------------------------------------------------------------------------
 * Why a custom server at all?
 * Next.js's App Router doesn't give you a long-lived socket to attach
 * Socket.io to — API routes are request/response, not persistent connections.
 * The standard pattern is to let Next handle normal page/API requests, but
 * create the underlying http.Server yourself first, so Socket.io can listen
 * on it too. That's all this file does: boot Next, hand it a server, and
 * layer real-time events on top of the same port.
 *
 * What happens here, end to end:
 *  1. A browser opens /some-room. Next renders the page (app/[room]/page.tsx),
 *     which reads the room's last-saved content straight from lib/db.js.
 *  2. The page's client component (components/RoomEditor.tsx) connects a
 *     socket and emits "join-room".
 *  3. Every keystroke emits "content-change", which we (a) broadcast to every
 *     other socket in that room instantly, and (b) persist to disk, debounced
 *     per-room so we're not hitting the filesystem on every single keystroke.
 *  4. Presence (how many sockets are in a room) and a lightweight "typing"
 *     ping are tracked the same way — in-memory Maps, broadcast on change.
 *
 * Known limitation (documented, not hidden): this uses "last write broadcast
 * wins" — there's no operational-transform/CRDT merge like Google Docs uses.
 * Fine for a single shared textarea used by a few people; if you want true
 * conflict-free concurrent editing, look at Yjs or Automerge as a drop-in
 * upgrade to the "content-change" handler below.
 */

const { createServer } = require('http');
const next = require('next');
const { Server } = require('socket.io');
const db = require('./lib/db');

const dev = process.env.NODE_ENV !== 'production';
const port = process.env.PORT || 3000;

const app = next({ dev });
const handle = app.getRequestHandler();

// roomName -> Set<socket.id>, purely in-memory presence tracking
const presence = new Map();
// roomName -> NodeJS.Timeout, so rapid keystrokes coalesce into one disk write
const saveTimers = new Map();
const SAVE_DEBOUNCE_MS = 800;

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new Server(httpServer, { path: '/socket.io' });

  function debouncedSave(roomName, content) {
    if (saveTimers.has(roomName)) {
      clearTimeout(saveTimers.get(roomName));
    }
    const timer = setTimeout(() => {
      db.saveRoomContent(roomName, content);
      saveTimers.delete(roomName);
      // Lets every connected client (including the typist) show "Synced"
      // instead of guessing client-side when the write actually landed.
      io.to(roomName).emit('synced');
    }, SAVE_DEBOUNCE_MS);
    saveTimers.set(roomName, timer);
  }

  io.on('connection', (socket) => {
    let joinedRoom = null;

    socket.on('join-room', (roomName) => {
      if (typeof roomName !== 'string' || !roomName) return;
      joinedRoom = roomName;
      socket.join(roomName);

      if (!presence.has(roomName)) presence.set(roomName, new Set());
      presence.get(roomName).add(socket.id);

      io.to(roomName).emit('presence', presence.get(roomName).size);
    });

    socket.on('content-change', ({ room, content }) => {
      if (!room || typeof content !== 'string') return;
      // Broadcast to everyone else in the room immediately…
      socket.to(room).emit('content-change', content);
      // …and persist to "disk" shortly after, debounced per room.
      debouncedSave(room, content);
    });

    socket.on('typing', (room) => {
      if (!room) return;
      socket.to(room).emit('typing');
    });

    socket.on('disconnect', () => {
      if (joinedRoom && presence.has(joinedRoom)) {
        presence.get(joinedRoom).delete(socket.id);
        io.to(joinedRoom).emit('presence', presence.get(joinedRoom).size);
      }
    });
  });

  httpServer.listen(port, () => {
    console.log(`> GlobalPad ready on http://localhost:${port}`);
  });
});
