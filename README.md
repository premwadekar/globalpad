# GlobalPad

A DONTPAD-inspired collaborative notes app. Type any path — `/study-notes`, `/dsa`, `/project-alpha` — and land in a shared, login-free workspace that anyone with the same link can read, edit, and drop files into, live.

## What's actually implemented

This build runs immediately with `npm install && npm run dev` — no MongoDB Atlas account, no Cloudinary/AWS keys, no Vercel/Render deploy required to try it locally.

- **Room-by-path notes** — visiting any path auto-creates the room (`app/[room]/page.tsx` → `lib/db.js`)
- **Real-time sync** — Socket.io broadcasts every keystroke to everyone else in the room (`server.js`)
- **Presence + typing indicator** — live "N online" count and a "someone is typing…" ping
- **Markdown editor** — toolbar (bold/italic/underline/headings/lists/checklists/code/links) + a sanitized live preview tab
- **File sharing** — drag-and-drop or click-to-browse uploads, progress bar, 50MB limit, type validation, download/preview links (PDFs and images preview inline; everything else downloads)
- **Dashboard** — the signature path-prompt to jump into any room, live search-as-you-type, recent rooms grid, stat cards (rooms / files / views)
- **Four real themes** — dark, light, cyberpunk, minimal — each a distinct palette, not a recolor
- **Autosave with sync status** — debounced writes, "Saving… / Synced" indicator driven by a real server acknowledgment

## What's intentionally stubbed (and why)

The original brief asks for a genuinely large product — AI summarization, version history, threaded comments, password-protected private rooms, PWA/offline support, JWT auth, full SEO tooling, analytics, and export to PDF/DOCX. Building all of that as working code wasn't realistic in one pass, and several pieces (MongoDB Atlas, Cloudinary/S3, a deployed Socket.io host) need accounts and credentials only you can provide. Rather than generate code that calls services that don't exist, this build:

1. Implements the core experience for real, end to end
2. Structures the data layer (`lib/db.js`) to match the brief's intended MongoDB schema, so swapping JSON-file storage for a real Mongo driver is a contained change, not a rewrite
3. Leaves clear extension points (see "Next steps" below) instead of fake/non-functional placeholders

## Architecture

```
server.js              Custom Node server: boots Next.js, attaches Socket.io
                        to the same HTTP server, handles join/content-change/
                        typing/presence events, debounced disk writes.

lib/db.js               File-backed "database" (data/db.json). Functions are
                        named and shaped to mirror the brief's UserRoom/File
                        schema — swap the internals for a Mongo driver later
                        without touching any caller.

lib/markdown.js          marked → isomorphic-dompurify. Sanitizes before any
                          dangerouslySetInnerHTML, since every room is
                          editable by anyone with the link.

app/page.tsx              Dashboard (server component, reads lib/db directly)
components/DashboardClient.tsx   Path-prompt hero, live search, room grid

app/[room]/page.tsx       Room page (server component, auto-creates on visit)
components/RoomEditor.tsx  Socket connection, markdown toolbar, write/preview
                            tabs, sync status, file sidebar
components/FileUpload.tsx  Drag-drop + XHR upload with progress
components/FileList.tsx    Renders uploaded files with icons + actions

app/api/rooms/route.ts            GET — search/list rooms (dashboard)
app/api/rooms/[room]/route.ts     GET/PUT — fallback REST read/save
app/api/upload/route.ts           POST — multipart upload to /public/uploads
```

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Socket.io · `marked` + `isomorphic-dompurify` for sanitized markdown. No ShadCN/Framer Motion/TipTap dependency was added — the toolbar and themes are hand-rolled to keep the install lightweight and the code easy to read end to end.

## Running it

```bash
npm install
npm run dev
# open http://localhost:3000
```

Open the same room URL in two browser tabs to see real-time sync, presence, and the typing indicator in action.

For a production run: `npm run build` then `npm start` (the start script sets `NODE_ENV=production` via `cross-env`, so it works on Windows/macOS/Linux alike).

## Known limitations

- **Sync model**: last-write-wins broadcast, not operational transform/CRDT. Fine for a handful of concurrent editors in a shared textarea; for true Google-Docs-style conflict resolution at scale, swap the `content-change` handler in `server.js` for a library like Yjs or Automerge.
- **Storage**: a single JSON file (`data/db.json`) and local disk uploads. This won't survive a serverless/multi-instance deploy (e.g. plain Vercel) — it assumes one long-running Node process, which is exactly what the custom `server.js` is. For real multi-instance deployment, point `lib/db.js` at MongoDB Atlas and `app/api/upload/route.ts` at Cloudinary/S3 (see `.env.example` for the variables those integrations would need).
- **No auth, no private rooms, no version history, no comments, no AI features yet** — see below.

## Next steps to reach the full original brief

| Feature | Where it would plug in |
|---|---|
| MongoDB Atlas | Rewrite `lib/db.js` internals only; every caller stays the same |
| Cloudinary/S3 uploads | Rewrite the disk-write block in `app/api/upload/route.ts` |
| Password-protected private rooms | Add `isPrivate`/`passwordHash` checks (bcrypt) in `app/[room]/page.tsx` before rendering |
| Version history | Snapshot `content` into a `VersionHistory` collection inside `debouncedSave` in `server.js` |
| Comments | New collection + a sidebar panel alongside `FileList` |
| AI summarize/translate/quiz | A new `app/api/ai/route.ts` calling the Anthropic API, surfaced as buttons in `RoomEditor` |
| PWA/offline | `manifest.json` + a service worker; straightforward to add to the App Router |
| Deployment | Frontend can't live on plain serverless Vercel as-is (custom server + in-memory presence); deploy the whole app to Render/Railway/Fly, or split Socket.io onto its own service if you want Vercel for the Next.js parts |

## Folder structure

```
app/                 Routes (dashboard, [room], API handlers)
components/          UI: RoomEditor, DashboardClient, FileUpload, etc.
lib/                 db.js (storage), markdown.ts, socketClient.ts
types/               Shared TypeScript interfaces
data/                JSON "database" (seeded with two example rooms)
public/uploads/      Uploaded files land here, served statically by Next
server.js            Custom server wiring Socket.io into Next.js
```
