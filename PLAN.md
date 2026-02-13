# YoutubeQ — YouTube Video Queue Extension

## Context

YouTube lacks a proper queue system like Spotify's. Users can't easily build a playlist on-the-fly, see total watch time, or have videos auto-stop after a set number (useful for bedtime). This extension injects a full queue management UI directly into YouTube, letting users add any video with one click, manage a persistent queue from a sidebar, and control playback behavior — all without leaving the page.

**Target:** Chrome (Manifest V3), with future cross-browser support via WXT. Eventually published to the Chrome Web Store.

**Tech stack:** WXT + Preact + TypeScript + SortableJS

---

## Architecture

```
┌──────────────────────────────────────────────┐
│          BACKGROUND SERVICE WORKER           │
│  - Single source of truth for queue state    │
│  - chrome.storage.local persistence          │
│  - Sleep timer via chrome.alarms             │
│  - Suggestion fetching (optional API)        │
│  - Message routing to all YouTube tabs       │
└──────────┬───────────────────────┬───────────┘
           │  chrome.runtime       │
           │  messaging            │
┌──────────▼───────────┐  ┌───────▼───────────┐
│   CONTENT SCRIPT     │  │   POPUP           │
│   (youtube.com)      │  │   (icon click)    │
│                      │  │                   │
│  - Shadow DOM sidebar│  │  - Quick overview │
│  - Add-to-queue btns │  │  - Timer shortcut │
│  - Video extraction  │  │  - Open sidebar   │
│  - Player control    │  │                   │
│  - SPA nav handling  │  │                   │
└──────────────────────┘  └───────────────────┘
```

All queue mutations go through the background worker. Content script and popup are consumers only.

---

## File Structure

```
YoutubeQ/
├── package.json
├── tsconfig.json
├── wxt.config.ts
├── .gitignore
├── assets/
│   └── icons/                       # Extension icons (16, 32, 48, 128px)
├── entrypoints/
│   ├── background.ts                # Service worker: queue state, timers, messaging
│   ├── content.ts                   # Content script bootstrap
│   ├── content/
│   │   ├── App.tsx                  # Root component
│   │   ├── components/
│   │   │   ├── Sidebar/
│   │   │   │   ├── Sidebar.tsx      # Queue sidebar panel
│   │   │   │   ├── Sidebar.module.css
│   │   │   │   ├── QueueItem.tsx    # Draggable queue row
│   │   │   │   ├── QueueHeader.tsx  # Title, count, total duration
│   │   │   │   ├── QueueFooter.tsx  # Sleep timer controls
│   │   │   │   └── EmptyState.tsx
│   │   │   ├── AddButton/
│   │   │   │   ├── AddButton.tsx    # "+Q" button on thumbnails/watch page
│   │   │   │   └── AddButton.module.css
│   │   │   ├── SleepTimer/
│   │   │   │   ├── SleepTimerModal.tsx
│   │   │   │   └── SleepTimerModal.module.css
│   │   │   ├── Suggestions/
│   │   │   │   ├── SuggestionsPanel.tsx
│   │   │   │   └── SuggestionsPanel.module.css
│   │   │   └── Toast/
│   │   │       ├── Toast.tsx        # "Added to queue" notification
│   │   │       └── Toast.module.css
│   │   ├── hooks/
│   │   │   ├── useQueue.ts          # Queue state + actions
│   │   │   ├── useYouTubeNavigation.ts
│   │   │   ├── useMutationObserver.ts
│   │   │   └── useSleepTimer.ts
│   │   └── injectors/
│   │       ├── thumbnailInjector.ts # Adds buttons to video thumbnails
│   │       └── watchPageInjector.ts # Adds button on watch page actions bar
│   └── popup/
│       ├── index.html
│       ├── Popup.tsx
│       └── Popup.module.css
├── lib/
│   ├── storage/
│   │   ├── queueStorage.ts          # Queue CRUD over chrome.storage.local
│   │   └── settingsStorage.ts
│   ├── youtube/
│   │   ├── extractors.ts            # Extract video data from YouTube DOM
│   │   ├── selectors.ts             # All YouTube CSS selectors (centralized)
│   │   ├── navigation.ts            # SPA navigation detection
│   │   └── playerControl.ts         # Pause/play the <video> element
│   ├── messaging/
│   │   └── messages.ts              # Typed message definitions
│   └── models/
│       ├── QueueItem.ts
│       ├── SleepTimer.ts
│       └── Settings.ts
└── public/
    └── (static assets if needed)
```

---

## Data Models

### QueueItem
```typescript
interface QueueItem {
  id: string;                // UUID (same video can be queued twice)
  videoId: string;           // YouTube video ID
  title: string;
  channelName: string;
  thumbnailUrl: string;
  durationSeconds: number;
  durationFormatted: string; // "12:34"
  addedAt: number;           // Unix timestamp
}
```

### QueueState — stored at `"youtubeq:queue"`
```typescript
interface QueueState {
  items: QueueItem[];
  nowPlayingIndex: number;   // -1 if nothing playing
  activeTabId: number | null;
}
```

### SleepTimerState — stored at `"youtubeq:sleep_timer"`
```typescript
interface SleepTimerState {
  enabled: boolean;
  mode: 'after_queue' | 'after_n_videos' | 'after_minutes';
  value: number;
  videosWatched: number;
}
```

---

## Implementation Phases

### Phase 1: Project Scaffold + Core Queue Logic
**Files:** `wxt.config.ts`, `package.json`, `lib/models/*`, `lib/storage/*`, `lib/messaging/*`, `entrypoints/background.ts`

1. Initialize WXT project with Preact + TypeScript template
2. Install dependencies: `sortablejs`, `@types/sortablejs`
3. Define data models (`QueueItem`, `QueueState`, `SleepTimerState`, `Settings`)
4. Implement `queueStorage.ts` — CRUD operations wrapping `chrome.storage.local`:
   - `getQueue()`, `addItem()`, `removeItem()`, `reorderItem()`, `clearQueue()`, `setNowPlaying()`
5. Define typed messages in `messages.ts` (`ADD_TO_QUEUE`, `REMOVE_FROM_QUEUE`, `REORDER_QUEUE`, `GET_QUEUE`, `QUEUE_UPDATED`, `VIDEO_ENDED`, etc.)
6. Implement `background.ts` — message listener that handles all queue mutations via storage functions and broadcasts `QUEUE_UPDATED` to all YouTube tabs

### Phase 2: YouTube Integration Layer
**Files:** `lib/youtube/*`, `entrypoints/content.ts`

1. Build `selectors.ts` — centralized YouTube DOM selectors:
   - Thumbnail renderers: `ytd-rich-item-renderer`, `ytd-video-renderer`, `ytd-compact-video-renderer`
   - Within renderers: `a#thumbnail`, `#video-title`, `ytd-channel-name a`, duration badge
   - Watch page: player `video.html5-main-video`, action bar, title, channel
2. Build `extractors.ts` — extract video data from a renderer element (videoId from href, title, channel, duration, thumbnail URL)
3. Build `navigation.ts` — triple-layer SPA navigation detection:
   - `yt-navigate-finish` event (YouTube's custom event, forwarded via `window.postMessage` from MAIN world)
   - `history.pushState` / `replaceState` interception
   - URL polling fallback (1s interval)
4. Build `playerControl.ts` — get reference to `<video>` element, pause/play, listen for `ended` event
5. Bootstrap content script entry in `content.ts` using WXT's `defineContentScript` with Shadow DOM UI mode

### Phase 3: Add-to-Queue Buttons
**Files:** `content/injectors/*`, `content/components/AddButton/*`, `content/components/Toast/*`

1. **Thumbnail injector** (`thumbnailInjector.ts`):
   - Use `MutationObserver` on `document.body` to detect new video renderer elements
   - For each new renderer, inject an `AddButton` component into the thumbnail area
   - Mark injected elements with `data-ytq-injected` to avoid duplicates
   - Re-run on SPA navigation events
2. **Watch page injector** (`watchPageInjector.ts`):
   - On watch page navigation, wait for action bar to appear, then inject a "Queue" button styled like YouTube's native action buttons
3. **AddButton component**: Small circular "+" overlay on thumbnails (visible on hover). On click:
   - Extract video data from parent renderer via `extractors.ts`
   - Send `ADD_TO_QUEUE` message to background
   - Show Toast notification ("Added to queue")
   - Brief checkmark animation

### Phase 4: Queue Sidebar UI
**Files:** `content/components/Sidebar/*`, `content/hooks/*`, `content/App.tsx`

1. **Shadow DOM mount**: Use WXT's `createShadowRootUi()` to mount sidebar — isolates CSS from YouTube
2. **Toggle button**: Fixed button on right viewport edge showing "Q" icon with queue count badge. Also toggleable via `Shift+Q` keyboard shortcut
3. **Sidebar panel** (slides in from right, 360px wide, overlays YouTube content):
   - **QueueHeader**: "Queue" title, item count, total duration (sum of all `durationSeconds`, formatted as "Xh Ym")
   - **Now Playing section**: Highlighted current video with thumbnail, title, channel
   - **Queue list**: Scrollable list of `QueueItem` components
     - Each item shows: thumbnail, title, channel, duration
     - Drag handle (☰) for reordering via SortableJS
     - Delete button (✕) to remove
     - Click to jump to that video
   - **EmptyState**: Shown when queue is empty, with guidance text
4. **useQueue hook**: Loads initial state from background, subscribes to `QUEUE_UPDATED` messages, exposes action functions
5. **Drag-and-drop**: Initialize SortableJS on the queue list container, send `REORDER_QUEUE` on drop

### Phase 5: Playback Control + Auto-Advance
**Files:** `lib/youtube/playerControl.ts`, `entrypoints/background.ts` (updates), `content/hooks/useQueue.ts` (updates)

1. **Video end detection**: After each watch page navigation, attach `ended` event listener to `<video>` element. Re-acquire reference if element is replaced
2. **Auto-advance flow**:
   - Content script detects video ended → sends `VIDEO_ENDED` to background
   - Background increments `nowPlayingIndex`, saves state, responds with next video
   - Content script navigates to next video using programmatic link click (preserves SPA):
     ```typescript
     const a = document.createElement('a');
     a.href = `/watch?v=${nextVideoId}`;
     document.body.appendChild(a);
     a.click();
     a.remove();
     ```
3. **YouTube autoplay suppression**: When queue is active, prevent YouTube's own autoplay from navigating to an unrelated video
4. **Multi-tab handling**: Track `activeTabId` in queue state. Only the active tab auto-advances. Broadcast updates to all tabs for sidebar sync

### Phase 6: Sleep Timer
**Files:** `content/components/SleepTimer/*`, `content/components/Sidebar/QueueFooter.tsx`, `entrypoints/background.ts` (updates)

1. **Three modes**:
   - **Stop after queue ends**: Don't auto-advance after last item. Just a flag check — no alarm needed
   - **Stop after N videos**: Count videos played since activation. On reaching N, pause playback
   - **Stop after M minutes**: Use `chrome.alarms.create('youtubeq-sleep', { delayInMinutes: M })`. On alarm fire, send `SLEEP_TIMER_EXPIRED` to active tab
2. **On timer expiration**: Content script calls `video.pause()` on the `<video>` element. Show a subtle "Sleep timer ended" overlay
3. **Timer UI**: Controls in `QueueFooter` at bottom of sidebar. Modal (`SleepTimerModal`) to select mode and value. When active, show countdown or "N videos remaining" in footer

### Phase 7: Suggestions
**Files:** `content/components/Suggestions/*`, `content/hooks/useSuggestions.ts`

1. **Primary source (no API key needed)**: Scrape YouTube's own "Up Next" recommendations from the watch page sidebar DOM (`ytd-compact-video-renderer` elements inside `ytd-watch-next-secondary-results-renderer`)
2. **Optional enhancement**: If user provides a YouTube Data API key in settings, fetch related videos via the API from the background worker (avoids CORS)
3. **Filtering**: Remove videos already in queue, remove Shorts (duration < 60s)
4. **Display**: Collapsible "Suggestions" section at bottom of sidebar (above footer). Each suggestion shows thumbnail, title, channel, duration, and a "+" button to add to queue
5. **Refresh**: Re-fetch suggestions on navigation to new watch page or when queue changes

### Phase 8: Extension Popup + Polish
**Files:** `entrypoints/popup/*`, `assets/icons/*`

1. **Popup**: Compact view showing current queue (count, total duration, now playing). Buttons to open sidebar, toggle timer. Link to settings
2. **Theme**: Detect YouTube's dark/light mode (check `<html dark>` attribute), match sidebar styling accordingly using CSS custom properties
3. **Animations**: Smooth sidebar slide-in/out, button hover effects, drag ghost styling, toast entrance/exit
4. **Extension icons**: Design 16/32/48/128px icons
5. **Chrome Web Store prep**: Write description, prepare screenshots, create privacy policy (extension only accesses youtube.com, stores data locally)

---

## Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| UI isolation | Shadow DOM via WXT | Prevents CSS conflicts with YouTube in both directions |
| State management | Background as single source of truth | Prevents race conditions across tabs, survives SPA navigations |
| SPA navigation | `yt-navigate-finish` + History API + polling | Triple-layer for reliability since YouTube changes frequently |
| Sleep timer | `chrome.alarms` API | Survives MV3 service worker termination (unlike `setTimeout`) |
| Suggestions | DOM scraping by default | Zero setup friction, no API key required |
| Selectors | Centralized in one file | Single point of maintenance when YouTube updates its DOM |
| Video navigation | Programmatic `<a>` click | Preserves YouTube's SPA behavior, avoids full page reload |

---

## Permissions Required

- `storage` — persist queue, settings, timer state
- `alarms` — sleep timer
- `activeTab` — interact with current YouTube tab
- **Host permissions:** `*://*.youtube.com/*` (content script injection), `https://www.googleapis.com/youtube/*` (optional API calls)

---

## Verification

1. **Build**: `npm run dev` — WXT opens Chrome with extension loaded, HMR active
2. **Add to queue**: Navigate to YouTube home, hover a thumbnail, click "+Q" button → video appears in sidebar queue
3. **Sidebar**: Click toggle button or press `Shift+Q` → sidebar slides in with queue items, drag to reorder, click ✕ to delete
4. **Playback**: Click a queue item → navigates to video. When video ends → auto-advances to next item
5. **Sleep timer**: Set "stop after 2 videos" → plays 2 videos then pauses
6. **Suggestions**: On watch page, sidebar shows suggestions section with related videos. Click "+" to add one
7. **Persistence**: Close and reopen browser → queue state preserved
8. **Multi-tab**: Open YouTube in two tabs → both sidebars show same queue state
9. **Production build**: `npm run build && npm run zip` → produces extension zip ready for Chrome Web Store
