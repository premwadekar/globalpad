/**
 * lib/db.js
 * ---------------------------------------------------------------------------
 * A tiny file-backed data layer that stands in for MongoDB Atlas.
 *
 * Why a JSON file instead of a real database?
 * This project needs to run with zero external accounts: no Mongo URI, no
 * Cloudinary/S3 keys. Every function below is written to mirror the shape
 * described in the project brief (UserRoom / File / VersionHistory /
 * Comments collections), so swapping this module for a real MongoDB driver
 * later only means rewriting the *inside* of these functions — nothing that
 * calls them (API routes, server.js) needs to change.
 *
 * Plain CommonJS on purpose: this file is required both by Next.js route
 * handlers (via the @/lib/db alias) and directly by server.js, which is a
 * plain Node script (not compiled by Next), so it can't use TS/ESM imports.
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

/** Reads the whole "database" off disk. Creates an empty shape if missing/corrupt. */
function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { rooms: {} };
  }
}

/** Persists the whole "database" back to disk. */
function writeDB(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

/** Mirrors the UserRoom schema from the brief, minus auth fields we don't implement yet. */
function ensureRoom(db, roomName) {
  if (!db.rooms[roomName]) {
    const now = new Date().toISOString();
    db.rooms[roomName] = {
      name: roomName,
      content: '',
      isPrivate: false,
      createdAt: now,
      updatedAt: now,
      views: 0,
      files: [], // embedded, matching the brief's File schema shape
    };
  }
  return db.rooms[roomName];
}

/** Fetches a room, auto-creating it on first visit (the core DONTPAD behavior) and counting a view. */
function getRoom(roomName) {
  const db = readDB();
  const room = ensureRoom(db, roomName);
  room.views += 1;
  writeDB(db);
  return room;
}

/** Reads a room without mutating view count — used by the Socket.io server on join. */
function peekRoom(roomName) {
  const db = readDB();
  return ensureRoom(db, roomName);
}

/** Overwrites note content (called from the Socket.io server, debounced, on every edit). */
function saveRoomContent(roomName, content) {
  const db = readDB();
  const room = ensureRoom(db, roomName);
  room.content = content;
  room.updatedAt = new Date().toISOString();
  writeDB(db);
  return room;
}

/** Appends a file's metadata after it's been written to /public/uploads. */
function addFile(roomName, file) {
  const db = readDB();
  const room = ensureRoom(db, roomName);
  room.files.push(file);
  room.updatedAt = new Date().toISOString();
  writeDB(db);
  return room;
}

/** All rooms, most-recently-updated first — backs the dashboard's "Recent Notes" list. */
function listRooms() {
  const db = readDB();
  return Object.values(db.rooms).sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

/** Case-insensitive substring search over room names — backs the dashboard search bar. */
function searchRooms(query) {
  const rooms = listRooms();
  if (!query) return rooms;
  const q = query.toLowerCase();
  return rooms.filter((r) => r.name.toLowerCase().includes(q));
}

/** Aggregate counts for the dashboard's stat cards. */
function getStats() {
  const rooms = listRooms();
  const totalFiles = rooms.reduce((sum, r) => sum + r.files.length, 0);
  const totalViews = rooms.reduce((sum, r) => sum + r.views, 0);
  return {
    totalRooms: rooms.length,
    totalFiles,
    totalViews,
  };
}

module.exports = {
  readDB,
  writeDB,
  getRoom,
  peekRoom,
  saveRoomContent,
  addFile,
  listRooms,
  searchRooms,
  getStats,
};
