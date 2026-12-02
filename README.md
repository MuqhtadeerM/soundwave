# Soundwave

A Spotify-style music and podcast streaming web app built with Next.js. It runs entirely in the browser on a mock catalog: no backend, no accounts, no database. Your playlists, likes, history and settings are saved in `localStorage`.

> **Status:** Feature-complete prototype. Audio is free sample music (SoundHelix) and artwork is placeholder imagery. Replace both with licensed content before any public launch.

## Features

**Playback**

- One shared audio engine behind the whole app, so music keeps playing as you navigate
- Play/pause, next/previous, draggable seek bar, volume and mute
- Shuffle and repeat (off, all, one)
- Loading spinner, plus a friendly error with "Try again" and "Skip"
- Restores your track, position, volume and settings after a reload (never auto-plays)
- OS media keys and lock-screen controls via the Media Session API

**Queue and playlists**

- Reorderable queue panel (drag, remove, clear, play next, add to queue)
- Playlist create, rename, delete, custom cover upload, drag-to-reorder
- Drag a track onto a sidebar playlist to add it (desktop)
- ⋯ menu on every track

**Browse and discover**

- Home with Recently played, Made for you, Trending, Popular albums, Featured artists, Recommended playlists, Podcasts, New releases
- Artist, album, podcast and curated-playlist pages
- Search with suggestions, recent and trending searches, category filters, grouped results
- Discover by genre and mood
- Library with category tabs, instant filter, sort, and grid/list toggle
- Liked Songs, follows, saved albums, listening history

**Now-playing experience**

- Expanded full-screen player
- Real-time audio visualizer (Web Audio API)
- Synced lyrics (a few mock tracks)
- Dynamic accent colors extracted from album artwork, with an on/off toggle

**Quality**

- Dark and light themes (persisted, no flash on load)
- Responsive layout: sidebar on desktop, bottom tab bar and drawer on mobile
- Keyboard shortcuts, focus trapping in dialogs, skip-to-content link, reduced-motion support
- Skeleton loaders, empty states, 404 and error screens (with a "Reset saved data" escape hatch)

## Tech stack

| Area             | Choice                                                |
| ---------------- | ----------------------------------------------------- |
| Framework        | Next.js 16 (App Router, Turbopack), React, TypeScript |
| Styling          | Tailwind CSS v4, CSS variables for theming            |
| State            | Zustand with `persist` middleware                     |
| Drag and drop    | `@dnd-kit/core`, `@dnd-kit/sortable`                  |
| Animation        | `framer-motion`                                       |
| Icons            | `lucide-react`                                        |
| Color extraction | `fast-average-color`                                  |
| Tests            | Vitest                                                |

## Getting started

**Requirements:** Node.js 20.9 or newer, npm.

```bash
npm install
npm run dev
```

Open the URL the terminal prints (usually http://localhost:3000; it may use 3001 if the port is busy).

### Scripts

| Command            | What it does               |
| ------------------ | -------------------------- |
| `npm run dev`      | Start the dev server       |
| `npm run build`    | Production build           |
| `npm run start`    | Serve the production build |
| `npm run lint`     | Run ESLint                 |
| `npm test`         | Run unit tests (Vitest)    |
| `npx tsc --noEmit` | Type-check                 |

Don't run `npm run build` while `npm run dev` is running. They share the `.next` folder and can corrupt each other.

## Audio setup (important)

The sample tracks come from [SoundHelix](https://www.soundhelix.com/). Their server does **not** send CORS headers, which means the browser blocks the audio visualizer from analysing it. Playback still works, but the visualizer shows a "not available" note.

To enable the visualizer, serve the audio from your own project:

```bash
mkdir -p public/audio
for i in $(seq 1 17); do
  curl -L -f -o "public/audio/SoundHelix-Song-$i.mp3" \
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-$i.mp3"
done
ls -lh public/audio   # expect 17 files, each several MB
```

Then make `src/lib/audio/sources.ts` return local paths:

```ts
export const soundHelix = (n: number): string =>
  `/audio/SoundHelix-Song-${n}.mp3`;
```

Hard refresh the browser (Ctrl+Shift+R) afterwards. Saved queues pick up the new path automatically, because the player looks up each track's current URL from the catalog.

Notes:

- `public/audio` is large. Consider adding it to `.gitignore`. Files ignored by git will not be in a deployed build, so host them on storage that sends CORS headers if you deploy.
- Podcast episodes currently reuse the same placeholder music files. Swap the `src` values in `src/data/podcasts.ts` for real spoken-word audio.

### Artwork

Artwork comes from `picsum.photos` via `src/lib/utils/artwork.ts`. Dynamic colors need to read image pixels, which requires CORS on the image host. If extraction fails, the app falls back to a stable per-album hue, so everything still works. For true colors, self-host the images in `public/art` and point `artworkUrl` at them.

## Keyboard shortcuts

| Key       | Action                        |
| --------- | ----------------------------- |
| `Space`   | Play / pause                  |
| `→` / `←` | Seek forward / back 5 seconds |
| `↑` / `↓` | Volume up / down              |
| `N` / `P` | Next / previous track         |
| `M`       | Mute / unmute                 |
| `?`       | Show shortcuts help           |

Shortcuts pause while you type in a text field, and arrow keys are left alone on sliders, menus and drag handles.

## Project structure

```
src/
  app/            Routes (Home, search, discover, library, playlists, albums, artists, podcasts, collections, liked, recent)
  components/     UI grouped by area: layout, player, queue, music, playlists, library, search, lyrics, ui
  data/           Mock catalog: artists, albums, tracks, podcasts, curated playlists, lyrics
  hooks/          Audio sync, visualizer, media session, shortcuts, dynamic theme, focus trap
  lib/            Audio engine, search and recommendations, theme/color math, storage, utilities
  store/          Zustand stores: player, playlists, library, search, ui, theme, toast, hydration
  types/          Shared TypeScript types
```

### How it fits together

- **One audio element.** `src/lib/audio/audio-engine.ts` owns a single `<audio>` element stored on `globalThis`, so hot reload can't create a second one. `useAudioPlayer` syncs it with the player store.
- **Store is the source of truth.** Components read from and write to Zustand stores. The audio controller applies the store's intent to the audio element.
- **Queue entries** are `{ uid, track }`, so the same song can be queued twice and drag-and-drop gets stable keys.
- **Hydration.** Stores use `skipHydration` and rehydrate once in `Providers`, then flip a hydration flag. Pages that depend on saved data show skeletons until it's ready, which avoids server/client mismatches.
- **Web Audio graph.** Built once, only when audio loaded in CORS mode. If the host rejects CORS, the player retries without it and the visualizer is disabled.
- **Recommendations** are a plain scoring function over your likes, follows and history. No AI or backend.

## Saved data

Everything is stored in your browser's `localStorage`:

| Key                   | Contents                                            |
| --------------------- | --------------------------------------------------- |
| `soundwave-player`    | Queue, current track, volume, mute, shuffle, repeat |
| `soundwave-position`  | Last track ID and playback time                     |
| `soundwave-playlists` | Your playlists (covers are compressed images)       |
| `soundwave-library`   | Likes, follows, saved albums, history               |
| `soundwave-search`    | Recent searches                                     |
| `soundwave-ui`        | Sidebar state, Library view and sort                |
| `soundwave-theme`     | Theme and dynamic colors                            |

To reset everything, use "Reset saved data" on the error screen, or run in the browser console:

```js
Object.keys(localStorage)
  .filter((k) => k.startsWith("soundwave-"))
  .forEach((k) => localStorage.removeItem(k));
location.reload();
```

## Testing

```bash
npm test
```

Unit tests cover search ranking and suggestions, color and contrast math, formatting helpers, and the player queue operations. UI behavior is checked manually in the browser.

## Troubleshooting

| Symptom                                        | Cause and fix                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------- |
| CORS error in the console for `soundhelix.com` | Expected when using remote audio. Self-host the files (see Audio setup).                    |
| 404 on `/audio/...`                            | A file didn't finish downloading. Re-run the download loop and check `ls -lh public/audio`. |
| Visualizer says "isn't available"              | The audio host doesn't allow analysis. Self-host the audio.                                 |
| `ERR_CONNECTION_REFUSED` on `/_next/hmr`       | The dev server stopped. Restart `npm run dev`.                                              |
| Odd build errors                               | Stop the dev server, delete `.next`, and restart.                                           |
| App breaks after bad saved data                | Use "Reset saved data", or clear the `soundwave-*` keys.                                    |

## Known limitations

- Shuffle has no history: Previous steps back one queue position, not to the song you actually heard before.
- Track lengths in lists are approximate until a song loads.
- Only a handful of tracks have lyrics, and the timestamps are made up.
- Search is word matching on the local catalog, with no typo tolerance.
- Drag-to-playlist is desktop only. Use the ⋯ menu on touch devices.
- No individual track detail pages.
- Needs a modern browser: Chrome/Edge 111+, Safari 16.4+, Firefox 128+.
- Not tested across browsers or on real devices.

## Licensing and content

- SoundHelix audio is free example content. Read their terms before shipping anything public.
- All lyrics, artist names, album titles, podcasts and bios are fictional mock data written for this project.
- Replace audio, artwork and podcast content with content you are licensed to use before any public release.
