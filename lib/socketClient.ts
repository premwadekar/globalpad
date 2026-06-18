'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

/** A single shared socket per browser tab, lazily created on first use. */
export function getSocket(): Socket {
  if (!socket) {
    socket = io({ path: '/socket.io' });
  }
  return socket;
}
