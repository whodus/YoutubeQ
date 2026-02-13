import {
  getQueue,
  addItem,
  removeItem,
  reorderItem,
  clearQueue,
  setNowPlaying,
  setActiveTab,
  advanceQueue,
} from '@/lib/storage/queueStorage';
import {
  getSleepTimer,
  saveSleepTimer,
  resetSleepTimer,
} from '@/lib/storage/settingsStorage';
import { DEFAULT_SLEEP_TIMER } from '@/lib/models';
import type { QueueMessage, BroadcastMessage } from '@/lib/messaging/messages';
import { broadcastToYouTubeTabs } from '@/lib/messaging/messages';

const SLEEP_ALARM_NAME = 'youtubeq-sleep';

export default defineBackground(() => {
  // Handle messages from content script and popup
  chrome.runtime.onMessage.addListener(
    (message: QueueMessage & { type: string }, sender, sendResponse) => {
      // Special handler: return the sender's tab ID
      if (message.type === 'GET_TAB_ID') {
        sendResponse(sender.tab?.id ?? null);
        return false;
      }
      handleMessage(message as QueueMessage, sender).then(sendResponse);
      return true; // async response
    },
  );

  // Handle sleep timer alarm
  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === SLEEP_ALARM_NAME) {
      const timer = await getSleepTimer();
      if (timer.enabled) {
        await resetSleepTimer();
        await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_EXPIRED' });
        const updatedTimer = await getSleepTimer();
        await broadcastToYouTubeTabs({
          type: 'SLEEP_TIMER_UPDATED',
          state: updatedTimer,
        });
      }
    }
  });
});

async function handleMessage(
  message: QueueMessage,
  sender: chrome.runtime.MessageSender,
): Promise<unknown> {
  switch (message.type) {
    case 'GET_QUEUE': {
      return getQueue();
    }

    case 'ADD_TO_QUEUE': {
      const state = await addItem(message.item);
      await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });
      return state;
    }

    case 'REMOVE_FROM_QUEUE': {
      const state = await removeItem(message.itemId);
      await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });
      return state;
    }

    case 'REORDER_QUEUE': {
      const state = await reorderItem(message.oldIndex, message.newIndex);
      await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });
      return state;
    }

    case 'CLEAR_QUEUE': {
      const state = await clearQueue();
      await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });
      return state;
    }

    case 'PLAY_ITEM': {
      const state = await setNowPlaying(message.index, message.tabId);
      await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });
      return state;
    }

    case 'SET_ACTIVE_TAB': {
      const state = await setActiveTab(message.tabId);
      return state;
    }

    case 'VIDEO_ENDED': {
      return handleVideoEnded(message.tabId);
    }

    case 'SET_SLEEP_TIMER': {
      return handleSetSleepTimer(message.enabled, message.mode, message.value);
    }

    case 'GET_SLEEP_TIMER': {
      return getSleepTimer();
    }

    case 'CANCEL_SLEEP_TIMER': {
      await chrome.alarms.clear(SLEEP_ALARM_NAME);
      const timer = await resetSleepTimer();
      await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_UPDATED', state: timer });
      return timer;
    }

    default:
      return null;
  }
}

async function handleVideoEnded(tabId: number): Promise<unknown> {
  // Check sleep timer first
  const timer = await getSleepTimer();

  if (timer.enabled) {
    if (timer.mode === 'after_n_videos') {
      const newCount = timer.videosWatched + 1;
      if (newCount >= timer.value) {
        // Timer reached — stop playback
        await resetSleepTimer();
        await chrome.alarms.clear(SLEEP_ALARM_NAME);
        await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_EXPIRED' });
        const updatedTimer = await getSleepTimer();
        await broadcastToYouTubeTabs({
          type: 'SLEEP_TIMER_UPDATED',
          state: updatedTimer,
        });
        return { action: 'sleep' };
      }
      // Increment counter
      await saveSleepTimer({ ...timer, videosWatched: newCount });
      await broadcastToYouTubeTabs({
        type: 'SLEEP_TIMER_UPDATED',
        state: { ...timer, videosWatched: newCount },
      });
    }

    if (timer.mode === 'until_video') {
      const queue = await getQueue();
      if (queue.nowPlayingIndex != null && queue.nowPlayingIndex >= timer.value) {
        await resetSleepTimer();
        await chrome.alarms.clear(SLEEP_ALARM_NAME);
        await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_EXPIRED' });
        const updatedTimer = await getSleepTimer();
        await broadcastToYouTubeTabs({
          type: 'SLEEP_TIMER_UPDATED',
          state: updatedTimer,
        });
        return { action: 'sleep' };
      }
    }
  }

  // Try to advance queue
  const { state, nextVideoId } = await advanceQueue();
  await broadcastToYouTubeTabs({ type: 'QUEUE_UPDATED', state });

  if (nextVideoId) {
    // Check "after_queue" mode — this just means stop after queue ends, so let it play
    return { action: 'play_next', videoId: nextVideoId, index: state.nowPlayingIndex };
  }

  // Queue ended
  if (timer.enabled && timer.mode === 'after_queue') {
    await resetSleepTimer();
    await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_EXPIRED' });
    const updatedTimer = await getSleepTimer();
    await broadcastToYouTubeTabs({
      type: 'SLEEP_TIMER_UPDATED',
      state: updatedTimer,
    });
    return { action: 'sleep' };
  }

  await broadcastToYouTubeTabs({ type: 'QUEUE_ENDED' });
  return { action: 'queue_ended' };
}

async function handleSetSleepTimer(
  enabled: boolean,
  mode: string,
  value: number,
): Promise<unknown> {
  await chrome.alarms.clear(SLEEP_ALARM_NAME);

  if (!enabled) {
    const timer = await resetSleepTimer();
    await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_UPDATED', state: timer });
    return timer;
  }

  const timer = {
    ...DEFAULT_SLEEP_TIMER,
    enabled: true,
    mode: mode as
      | 'after_queue'
      | 'after_n_videos'
      | 'after_minutes'
      | 'until_video'
      | 'at_time',
    value,
    videosWatched: 0,
    startedAt: Date.now(),
  };

  if (mode === 'after_minutes') {
    await chrome.alarms.create(SLEEP_ALARM_NAME, { delayInMinutes: value });
  }

  if (mode === 'at_time') {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const targetMinutes = value % (24 * 60);
    const deltaMinutes =
      targetMinutes >= nowMinutes ? targetMinutes - nowMinutes : 24 * 60 - nowMinutes + targetMinutes;
    await chrome.alarms.create(SLEEP_ALARM_NAME, { delayInMinutes: Math.max(1, deltaMinutes) });
  }

  const saved = await saveSleepTimer(timer);
  await broadcastToYouTubeTabs({ type: 'SLEEP_TIMER_UPDATED', state: saved });
  return saved;
}
