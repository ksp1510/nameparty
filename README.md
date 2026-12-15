# NameParty

Collect baby name suggestions at a shower or party. A host creates an event and gets two links: a **guest link** to share (or show as a QR code), where guests suggest names, and a private **admin link** that shows every suggestion grouped by name, most popular first.

## Features

- Password-protected event creation, so only you can create events
- Optional auto-close timer (1–1440 minutes) with a live countdown for guests and host
- Host can close submissions early; closed events reject new names on the server too
- Duplicate names are grouped case- and space-insensitively, with the guests who suggested them and any gender tags
- QR code for the guest link
- The admin key is stored only as a SHA-256 hash and compared in constant time

## Stack

Next.js 16 (App Router, server actions) · React 19 · Tailwind CSS 4 · Supabase (Postgres) · Vitest

## Set up

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | What it is |
   | --- | --- |
   | `SUPABASE_URL` | Project URL (Settings → API) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service-role key, used only on the server |
   | `CREATE_EVENT_PASSWORD` | Password needed to create an event |
   | `NEXT_PUBLIC_SITE_URL` | Base URL for the generated links, e.g. `https://nameparty.example.com` |

3. Install and run:

   ```bash
   npm install
   npm run dev      # http://localhost:3000
   ```

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |

## Pages

| Path | Who | What |
| --- | --- | --- |
| `/create` | Host | Create an event (needs `CREATE_EVENT_PASSWORD`) |
| `/create/success` | Host | Guest link, admin link and QR code |
| `/e/{slug}` | Guests | Suggest a name |
| `/admin/{slug}?key=…` | Host | Results, countdown, close submissions |
