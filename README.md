# Soundwave

A music and podcast streaming web app built with Next.js. It has a persistent audio player, a drag-and-drop queue, playlists, a searchable library, a real-time audio visualizer, time-synced lyrics, keyboard shortcuts, and a theme that adapts to album artwork.

There is no backend. All catalog data is mock data in `src/data`, and all user data (queue, playlists, likes, history, settings) is saved in the browser's `localStorage`.

> **Demo video:** _add your Loom / MP4 link here_
> **Repository:** _add your GitHub URL here_

---

## Deliverables checklist

`[x]` means the feature is implemented in code. Sign off each one yourself with the manual run in [Testing](#testing).

- [x] Persistent player: play/pause, seek, volume, shuffle, repeat
- [x] Mini and expanded player modes; audio never restarts on navigation
- [x] Drag-to-reorder queue
- [x] Create, rename and delete playlists; add tracks via context menu or drag
- [x] Library with instant search, filters, album/artist/podcast pages
- [x] "Recently played" and "Made for you" sections (mock logic)
- [x] Canvas audio visualizer using Web Audio AnalyserNode
- [x] Time-synced scrolling lyrics
- [x] Media keyboard shortcuts
- [x] Theme that adapts to album art colors
- [x] Queue and library survive a reload
- [x] Responsive mobile layout, skeletons
- [ ] GitHub repo + Loom/MP4 demo _((https://1drv.ms/v/c/b1eb5d9b2a2d82e5/IQBHFmsIib5YTbeV1NcHFw3dAf2ORytbABEyjIjgHgZWbDs?e=WmBcNn)](#recording-the-demo))_

---

## Tech stack

| Area             | Choice                                                                 |
| ---------------- | ---------------------------------------------------------------------- |
| Framework        | Next.js (App Router), React, TypeScript (strict, no `any`)             |
| Styling          | Tailwind CSS v4 (CSS-variable design tokens), `tailwind-merge`, `clsx` |
| Icons            | Lucide React                                                           |
| State            | Zustand (with `persist` middleware for local persistence)              |
| Audio            | HTML5 `<audio>` (one shared element) + Web Audio API (`AnalyserNode`)  |
| Animation        | Framer Motion (expanded player, mobile drawer)                         |
| Drag and drop    | dnd-kit (`core`, `sortable`, `utilities`)                              |
| Color extraction | `fast-average-color`                                                   |
| Tests            | Vitest                                                                 |

---

## Getting started

**Requirements:** Node.js 20 or newer. The first `npm run dev` or `npm run build` needs an internet connection, because the Inter font is fetched through `next/font/google`.

```bash
git clone <your-repo-url> soundwave
cd soundwave
npm install
```

### 1. Add the audio files (required)

The app plays the free SoundHelix example tracks. The SoundHelix server does **not** send CORS headers, so the audio is served from this project's own `public/audio` folder. That keeps playback reliable and lets the visualizer analyse the audio.

```bash
mkdir -p public/audio
for i in $(seq 1 17); do
  f="public/audio/SoundHelix-Song-$i.mp3"
  if [ -f "$f" ] && [ "$(wc -c < "$f")" -gt 1000000 ]; then continue; fi
  rm -f "$f"
  curl -L -f -sS -o "$f" "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-$i.mp3" || echo "FAILED: $i"
done
ls -lh public/audio
```

You should see 17 files of several MB each (about 100 to 150 MB in total). The script is safe to re-run and skips complete files.

`src/lib/audio/sources.ts` must return the local path:

```ts
export const soundHelix = (n: number): string =>
  `/audio/SoundHelix-Song-${n}.mp3`;
```

If you keep `public/audio` out of git (recommended because of its size), add it to `.gitignore` and run the script after cloning.

### 2. Artwork (optional)

Artwork comes from `picsum.photos` by default. The color-extraction feature reads image pixels, which needs the image host to send CORS headers. Check it with:

```bash
curl -sIL "https://picsum.photos/seed/neon-tides/600/600" | grep -i "access-control"
```

If that prints nothing, the theme still works but falls back to a stable per-album color instead of the real artwork color. To get true colors, self-host the artwork:

```bash
mkdir -p public/art
for s in nova-lane kairo-vale luma-grey echo-harbor velvet-static juno-fields \
  neon-tides paper-skies quiet-machines harbor-lights chrome-hearts soft-focus \
  golden-hour-drive rainy-window tidal dev-null-daily slow-mornings backroom-beats \
  collection-late-night-drive collection-focus-flow collection-sunrise-mix \
  collection-synth-dreams collection-rainy-day-radio; do
  curl -L -o "public/art/$s.jpg" "https://picsum.photos/seed/$s/600/600"
done
```

Then change `artworkUrl` in `src/lib/utils/artwork.ts` to return `` `/art/${seed}.jpg` ``.

### 3. Run

```bash
npm run dev      # development server at http://localhost:3000
npm run build    # production build (also type-checks and lints)
npm run start    # serve the production build
npm test         # unit tests (Vitest)
```

Don't run `npm run build` or `npm run start` while `npm run dev` is running. They share the `.next` folder and can corrupt each other.

---

## Features

### Persistent player

A single shared `HTMLAudioElement` lives on `globalThis` (`src/lib/audio/audio-engine.ts`). It is created once and never per-track or per-card. A controller hook (`use-audio-player.ts`) is mounted once in the root layout and syncs the player store with that element, so navigating between pages never touches playback.

- Play/pause, previous/next (previous restarts the track if you are more than 3 seconds in), seek, volume, mute
- Shuffle never picks the current track twice in a row
- Repeat off / all / one
- Loading spinner while a track buffers; friendly error bar with **Try again** and **Skip** when a track fails
- The seek bar commits on release while dragging (no seek spam) and responds instantly to the keyboard

### Mini and expanded player

- **Mini player** (bottom bar): artwork, title, artist, like, controls, progress, volume, queue, expand. On phones it becomes a compact bar above the bottom navigation.
- **Expanded player**: opens by clicking the track info or the expand button, and closes with the chevron or Escape. It has large artwork, full controls (shuffle and repeat always visible), volume, lyrics toggle, queue access, a keyboard-shortcuts button, and a "Dynamic colors" toggle. It traps focus, restores focus on close, and respects the OS "reduce motion" setting.

### Queue (drag to reorder)

Queue entries are `{ uid, track }`, so the same song can be queued twice. The queue panel (a sidebar on desktop, a full-screen sheet on phones) supports:

- Drag-to-reorder with a handle, by pointer or keyboard (focus the handle, press Space, use the arrows)
- Click a row to jump to it, remove a row, **Clear** (keeps the current track)
- **Play next** and **Add to queue** from any track's menu
- The playing track keeps playing through every reorder and removal; the active row is highlighted

### Playlists

- Create (named "My Playlist #N", opened ready to rename), rename inline, delete with a confirmation dialog
- Custom cover image: uploaded images are center-cropped and compressed to 512px JPEG before being stored
- Add tracks from the **⋯ context menu** (including "New playlist"), or by **dragging a track onto a playlist in the sidebar**
- Remove tracks, drag-to-reorder inside a playlist, Play and Shuffle
- Curated playlists ("Recommended playlists") can be saved as your own editable copy
- Empty states and skeletons throughout

### Library, Search and Discover

- **Library**: category filters (All, Playlists, Artists, Albums, Podcasts, Liked Songs), instant filter box, sort by recently added or alphabetical, grid/list toggle, a recently played shelf, and clickable cards. View and sort are remembered.
- **Search**: instant results grouped into Tracks, Artists, Albums, Playlists (yours and curated) and Podcasts/Episodes, with suggestion chips, recent searches (saved, removable), trending searches, and category filters.
- **Discover**: featured collections, genres, moods, trending music, popular podcasts.
- **Detail pages**: artist (popular tracks, albums, singles, related artists, follow), album (play, shuffle, save, tinted header), podcast (episodes, follow), curated playlist.

### Recently played and Made for you

Mock recommendation logic, with no AI and no backend (`src/lib/recommendations.ts`):

- **Recently played**: every track that starts playing is written to a history (newest first, capped at 100). Home, the Library and `/recent` show unique tracks, plus albums.
- **Made for you**: builds artist and genre affinity scores from your likes, followed artists and recency-weighted history, then ranks the catalog (affinity plus a small popularity boost). Liked and just-played tracks are slightly demoted to favor discovery. With no signals yet it falls back to popularity. It updates as soon as your preferences change.

### Audio visualizer

`use-audio-visualizer.ts` wires the shared audio element into a Web Audio `AnalyserNode` and draws 48 log-spaced frequency bars on a canvas with smoothing. It reads the real audio signal, with no fake CSS animation.

- The bars follow the theme accent color and settle after a pause (the animation loop stops when idle)
- Cleans up its animation frame and `ResizeObserver`
- The audio graph is built once and the `AudioContext` is never closed or suspended, because after wiring, Web Audio owns the element's output
- The graph is only built when the audio loaded in CORS mode. If the audio host rejects CORS, the player retries without it (audio still plays) and the visualizer shows a short "not available" note.

### Synced lyrics

Locally stored lyrics with timestamps (`src/data/lyrics.ts`). The active line is highlighted and scrolled to the center, and clicking a line seeks to it. Manually scrolling pauses auto-scroll for a few seconds. Lyrics are original mock text for six tracks; other tracks show "No lyrics available".

### Keyboard shortcuts

Global, and ignored while you type in a text field or when a dialog is open.

| Key       | Action                        |
| --------- | ----------------------------- |
| `Space`   | Play / pause                  |
| `→` / `←` | Seek forward / back 5 seconds |
| `↑` / `↓` | Volume up / down              |
| `N` / `P` | Next / previous track         |
| `M`       | Mute / unmute                 |
| `?`       | Show the shortcuts dialog     |

Space on a focused button still presses the button, and arrow keys on a focused slider, menu or drag handle keep their own behavior. The OS media keys, headphone buttons and lock-screen widget also work through the Media Session API.

### Theme that adapts to album art

When a track plays, the dominant color of its artwork is extracted and turned into an accent (`src/lib/theme`). The accent drives buttons, active items, the seek bar, the visualizer and the expanded player's gradient, and fades smoothly between tracks. Album pages get an artwork-tinted header.

- Accessible by construction: the accent used for fills always keeps white text readable (WCAG contrast of at least 4.5), and the accent used as text or icons is separately adjusted to be readable on the page background in both dark and light themes
- Falls back to a stable per-album color if artwork can't be read, and to the brand violet for gray artwork
- **Dynamic colors** can be switched off in the expanded player; the choice is saved
- Dark theme by default, with an optional light theme

### Persistence

Everything below survives a reload. **Nothing auto-plays after a reload**, because browsers block autoplay. The state is restored and you press play to resume.

| `localStorage` key    | Contents                                                                |
| --------------------- | ----------------------------------------------------------------------- |
| `soundwave-player`    | Queue, current track, volume, mute, shuffle, repeat                     |
| `soundwave-position`  | Last track and playback position                                        |
| `soundwave-playlists` | Playlists (ids, names, covers, track order)                             |
| `soundwave-library`   | Liked songs, followed artists/podcasts, saved albums, listening history |
| `soundwave-search`    | Recent searches                                                         |
| `soundwave-ui`        | Sidebar state, Library view and sort                                    |
| `soundwave-theme`     | Light/dark and dynamic-colors preference                                |

Saved data is validated on load, so a corrupted or outdated entry is dropped instead of crashing the app. Writes are de-duplicated and tolerate full or blocked storage (`src/lib/storage/deduped-storage.ts`).

### Responsive layout, skeletons and states

- **Desktop/tablet**: collapsible sidebar with playlists as drop targets
- **Phone**: bottom navigation plus a slide-out drawer, compact player, full-screen queue sheet and expanded player, 44px touch targets, no horizontal page scroll
- **Skeletons** for Home shelves, Library, playlists, Liked and Recent, and a route-level `loading.tsx`
- **Empty states** for the library, playlists, search, queue, liked songs and history
- **Error states**: audio errors with retry, a missing-artwork fallback, a friendly 404, and an app error page with **Try again** and **Reset saved data**
- Accessibility: labeled controls, a skip link, focus management in dialogs, `aria-live` toasts, keyboard-operable menus and drag handles

---

## Project structure

```
soundwave/
├─ public/
│  ├─ audio/                  # SoundHelix MP3s (see Getting started)
│  └─ art/                    # optional self-hosted artwork
└─ src/
   ├─ app/                    # App Router
   │  ├─ page.tsx             # Home
   │  ├─ discover/  search/  library/  liked/  recent/
   │  ├─ playlists/  playlists/[id]/
   │  ├─ albums/[id]/  artists/[id]/  podcasts/  podcasts/[id]/  collections/[id]/
   │  └─ layout.tsx  globals.css  error.tsx  not-found.tsx  loading.tsx
   ├─ components/
   │  ├─ layout/              # shell, sidebar, mobile nav, providers, drag-and-drop provider
   │  ├─ navigation/          # nav items and links
   │  ├─ player/              # player bar, expanded player, controls, seek, volume, visualizer, dialogs
   │  ├─ queue/               # queue panel
   │  ├─ playlists/           # covers, cards, sidebar list, create button
   │  ├─ library/             # library cards and rows
   │  ├─ music/               # track rows/menus, cards, shelves, like button, episode rows
   │  ├─ lyrics/              # synced lyrics panel
   │  ├─ browse/  search/     # genre/mood tiles, search view
   │  └─ ui/                  # buttons, chips, modal, sortable list, skeletons, empty states, toaster
   ├─ store/                  # Zustand stores (player, playlist, library, theme, ui, search, toast, hydration, audio-fx)
   ├─ hooks/                  # audio player, visualizer, shortcuts, media session, dynamic theme, etc.
   ├─ data/                   # mock catalog: artists, albums, tracks, podcasts, playlists, lyrics, genres/moods
   ├─ lib/
   │  ├─ audio/               # shared audio element, Web Audio graph, sources
   │  ├─ theme/               # color math and artwork color extraction
   │  ├─ storage/             # de-duplicated localStorage, playback position
   │  ├─ utils/               # formatting, ids, arrays, images, class names
   │  ├─ dnd/                 # drag-and-drop payload types
   │  ├─ search.ts            # search and suggestions
   │  └─ recommendations.ts   # "Made for you" and recently played logic
   └─ types/                  # music, player and playlist types
```

---

## Architecture notes

- **Playback state flows one way.** Components call store actions (`playQueue`, `next`, `seek`, ...). The store holds user intent. `use-audio-player.ts` applies it to the audio element and reports element events (time, duration, errors, ended) back into the store.
- **Hydration safety.** Persisted stores use `skipHydration` and are rehydrated after mount in `providers.tsx`. Pages that depend on saved data wait for a hydration flag, so there are no server/client mismatches and no flash of "not found".
- **Catalog lookups win over saved copies.** The queue stores track snapshots, but the player resolves each track's current audio URL and artwork from the catalog, so changing a URL in `src/data` takes effect without clearing storage.
- **Podcast episodes are tracks.** Episodes extend the `Track` type, so the player, queue, playlists, likes and history handle them with no special cases.
- **CORS and the audio graph.** Audio loads in CORS mode so it can be analysed. If the host rejects that, the player retries without CORS (the visualizer is then disabled). Once the Web Audio graph exists, a non-CORS source would play silently, so all audio should be same-origin or CORS-enabled.

---

## Testing

### Automated

```bash
npm test
```

Covers search ranking and suggestions, the color/contrast math (accent stays readable across hues in both themes), formatting helpers, array reordering, and the queue operations in the player store.

### Static checks

```bash
npx tsc --noEmit
npm run lint
npm run build && npm run start
```

### Manual acceptance run (about 15 minutes)

Keep the browser console open and look for "Hydration failed" while you hard-refresh `/`, `/discover`, `/search`, `/library`, `/playlists`, `/liked`, `/recent`, `/podcasts`, `/albums/alb-neon-tides`, `/artists/art-nova-lane`, `/collections/focus-flow` and a nonexistent URL.

- [ ] Music plays from real audio URLs, and audio continues (no restart) while you navigate between pages
- [ ] Play/pause, previous/next, seek, volume and mute work
- [ ] Shuffle and repeat (off, all, one) behave correctly
- [ ] Mini and expanded players open and close; the expanded player shows lyrics and the visualizer
- [ ] Queue drag-and-drop works, and the queue survives a reload
- [ ] Playlist create, rename, cover and delete work, and tracks can be added (menu and drag) and removed
- [ ] Library search, filters, sort and grid/list update instantly
- [ ] Artist, album and podcast pages work (follow and save toggles)
- [ ] Recently played and Made for you update as you listen and like songs
- [ ] The visualizer reacts to the music; lyrics sync (tracks 1, 2, 4, 10, 14, 20); all keyboard shortcuts work
- [ ] The accent changes with album art, and the Dynamic colors toggle works
- [ ] At about 375px: bottom nav, compact player, queue sheet and expanded player work, with no horizontal scroll
- [ ] Skeletons and empty states appear (clear site data for a fresh profile; throttle to Slow 3G)
- [ ] No broken buttons or links, no TypeScript errors, no major console errors, no hydration errors

### Check that playback isn't spamming storage

With a song playing, paste this in the **browser DevTools console** (not the terminal):

```js
const orig = Storage.prototype.setItem;
let writes = 0;
Storage.prototype.setItem = function (k, v) {
  if (k === "soundwave-player") writes += 1;
  return orig.call(this, k, v);
};
setTimeout(() => {
  Storage.prototype.setItem = orig;
  console.log("player writes in 10s:", writes);
}, 10000);
```

Expect 0 to 2.

---

## Recording the demo

A 2 to 3 minute screen recording (Loom, or an MP4 from OBS) that shows the following in order:

1. **Home**: greeting, shelves, play a track from a card.
2. **Navigate** to Discover, Library and an album page while the song keeps playing (audio never restarts).
3. **Player**: seek, volume, shuffle, repeat; open the **expanded player**; show the **visualizer**, then toggle **lyrics** and click a line.
4. **Queue**: open it, drag to reorder, remove a track. Use the keyboard shortcuts (Space, N, P, M, ←/→, ?).
5. **Playlists**: create one, rename it, add a track from the ⋯ menu, drag another from Home onto the sidebar playlist, reorder, change the cover.
6. **Library and Search**: type in the filter box, switch tabs and sort, search "synthwave" and use the filters.
7. **Personalization**: like a few songs and follow an artist, then show **Made for you** and **Recently played** changing.
8. **Theme**: play tracks from different albums and show the accent color change; toggle Dynamic colors.
9. **Reload the page**: the queue, library and settings come back and nothing auto-plays.
10. **Mobile**: DevTools device mode at about 375px showing the bottom nav, drawer, compact player and queue sheet.

### Publishing the repo

```bash
git add .
git commit -m "Soundwave: music and podcast streaming app"
git remote add origin https://github.com/<you>/soundwave.git
git push -u origin main
```

Create the empty repository on GitHub first, then put its URL and your demo link at the top of this file.

---

## Known limitations

- **Mock data only.** There is no backend, authentication or payments, and the recommendations are a scoring heuristic, not a model.
- **Podcast episodes play placeholder music**, and some singles reuse audio files. Replace `src` in `src/data/podcasts.ts` and `tracks.ts` with your own licensed files for real content.
- **Track and episode durations in lists are approximate** until a song loads; the player always shows the real duration.
- **Lyrics** exist for six tracks only, with made-up timing, so lines may not line up exactly with the audio.
- **Shuffle** has no history: Previous steps to the earlier queue position, not the previously heard song.
- **Arrow keys** don't scroll the page, because they are assigned to seek and volume.
- **Track detail pages** don't exist; add-to-playlist is available from the ⋯ menu everywhere.
- **No end-to-end or cross-browser test suite** yet.

### Browser support

Chrome/Edge 111+, Safari 16.4+, Firefox 128+ (the theme uses `color-mix`, `@property` and `dvh`).

---

## Troubleshooting

| Symptom                                                    | Cause and fix                                                                                                                                                                                                                                   |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Console: `blocked by CORS policy ... soundhelix.com`       | The app is still pointing at the remote audio. Make sure `src/lib/audio/sources.ts` returns `/audio/...`, the files are in `public/audio`, and hard-refresh (Ctrl+Shift+R). Playback still works through a fallback, but the visualizer is off. |
| `GET /audio/SoundHelix-Song-N.mp3 404`                     | That file isn't in `public/audio`. Re-run the download script.                                                                                                                                                                                  |
| Visualizer says "not available"                            | The audio host doesn't allow analysis. Serve the files from `public/audio`, then reload.                                                                                                                                                        |
| `WebSocket ... /_next/hmr ... ERR_CONNECTION_REFUSED`      | The dev server has stopped. Restart `npm run dev`, and use the URL/port it prints.                                                                                                                                                              |
| Odd build errors after switching between dev and build     | Stop the server, `rm -rf .next`, and start again.                                                                                                                                                                                               |
| App crashes or acts strangely after code changes           | Click **Reset saved data** on the error page, or clear the `soundwave-*` keys in localStorage, then hard-refresh.                                                                                                                               |
| Nothing plays after a reload                               | By design (browser autoplay rules). Press play.                                                                                                                                                                                                 |
| Accent color doesn't match the artwork                     | The artwork host lacks CORS, so the app uses its per-album fallback color. Self-host the artwork (see Getting started).                                                                                                                         |
| Editing a store file in dev leaves the player acting oddly | Hard-refresh. The audio element survives hot reload but store state resets.                                                                                                                                                                     |

---

## Credits and licensing

- **Audio:** [SoundHelix](https://www.soundhelix.com) example tracks, used as free placeholder audio. Read their terms before publishing anything public, and replace them with audio you are licensed to use.
- **Artwork:** placeholder images from [Lorem Picsum](https://picsum.photos). Check its terms before public use.
- **Lyrics, artist names, album titles and podcast descriptions:** original fictional content written for this project.
- **Code license:** _add your license here (for example MIT)_.
