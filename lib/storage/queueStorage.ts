import type { QueueItem, QueueState } from '../models';
import { DEFAULT_QUEUE_STATE } from '../models';

const STORAGE_KEY = 'youtubeq:queue';

export async function getQueue(): Promise<QueueState> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] ?? { ...DEFAULT_QUEUE_STATE };
}

async function saveQueue(state: QueueState): Promise<QueueState> {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
  return state;
}

export async function addItem(
  item: Omit<QueueItem, 'id' | 'addedAt'>,
): Promise<QueueState> {
  const state = await getQueue();
  const newItem: QueueItem = {
    ...item,
    id: crypto.randomUUID(),
    addedAt: Date.now(),
  };
  state.items.push(newItem);
  return saveQueue(state);
}

export async function removeItem(itemId: string): Promise<QueueState> {
  const state = await getQueue();
  const idx = state.items.findIndex((i) => i.id === itemId);
  if (idx === -1) return state;

  state.items.splice(idx, 1);

  // Adjust nowPlayingIndex
  if (state.nowPlayingIndex >= state.items.length) {
    state.nowPlayingIndex = state.items.length - 1;
  } else if (idx < state.nowPlayingIndex) {
    state.nowPlayingIndex--;
  } else if (idx === state.nowPlayingIndex) {
    // Current item was removed; keep index but it now points to next item
    if (state.nowPlayingIndex >= state.items.length) {
      state.nowPlayingIndex = -1;
    }
  }

  return saveQueue(state);
}

export async function reorderItem(
  oldIndex: number,
  newIndex: number,
): Promise<QueueState> {
  const state = await getQueue();
  if (
    oldIndex < 0 ||
    oldIndex >= state.items.length ||
    newIndex < 0 ||
    newIndex >= state.items.length
  ) {
    return state;
  }

  const [moved] = state.items.splice(oldIndex, 1);
  state.items.splice(newIndex, 0, moved);

  // Adjust nowPlayingIndex to follow the currently playing item
  if (state.nowPlayingIndex === oldIndex) {
    state.nowPlayingIndex = newIndex;
  } else if (oldIndex < state.nowPlayingIndex && newIndex >= state.nowPlayingIndex) {
    state.nowPlayingIndex--;
  } else if (oldIndex > state.nowPlayingIndex && newIndex <= state.nowPlayingIndex) {
    state.nowPlayingIndex++;
  }

  return saveQueue(state);
}

export async function clearQueue(): Promise<QueueState> {
  return saveQueue({ ...DEFAULT_QUEUE_STATE });
}

export async function setNowPlaying(
  index: number,
  tabId: number | null,
): Promise<QueueState> {
  const state = await getQueue();
  state.nowPlayingIndex = index;
  if (tabId !== null) {
    state.activeTabId = tabId;
  }
  return saveQueue(state);
}

export async function setActiveTab(tabId: number): Promise<QueueState> {
  const state = await getQueue();
  state.activeTabId = tabId;
  return saveQueue(state);
}

export async function advanceQueue(): Promise<{
  state: QueueState;
  nextVideoId: string | null;
}> {
  const state = await getQueue();
  const nextIndex = state.nowPlayingIndex + 1;

  if (nextIndex >= state.items.length) {
    // Queue ended
    return { state, nextVideoId: null };
  }

  state.nowPlayingIndex = nextIndex;
  const saved = await saveQueue(state);
  return { state: saved, nextVideoId: state.items[nextIndex].videoId };
}
