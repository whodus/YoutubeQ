import type { QueueItem, QueueState, SleepTimerState, SleepTimerMode } from '../models';

// --- Request types (content/popup → background) ---

export interface AddToQueueRequest {
  type: 'ADD_TO_QUEUE';
  item: Omit<QueueItem, 'id' | 'addedAt'>;
}

export interface RemoveFromQueueRequest {
  type: 'REMOVE_FROM_QUEUE';
  itemId: string;
}

export interface ReorderQueueRequest {
  type: 'REORDER_QUEUE';
  oldIndex: number;
  newIndex: number;
}

export interface ClearQueueRequest {
  type: 'CLEAR_QUEUE';
}

export interface GetQueueRequest {
  type: 'GET_QUEUE';
}

export interface PlayItemRequest {
  type: 'PLAY_ITEM';
  index: number;
  tabId: number;
}

export interface VideoEndedRequest {
  type: 'VIDEO_ENDED';
  tabId: number;
}

export interface SetSleepTimerRequest {
  type: 'SET_SLEEP_TIMER';
  enabled: boolean;
  mode: SleepTimerMode;
  value: number;
}

export interface GetSleepTimerRequest {
  type: 'GET_SLEEP_TIMER';
}

export interface CancelSleepTimerRequest {
  type: 'CANCEL_SLEEP_TIMER';
}

export interface SetActiveTabRequest {
  type: 'SET_ACTIVE_TAB';
  tabId: number;
}

export type QueueMessage =
  | AddToQueueRequest
  | RemoveFromQueueRequest
  | ReorderQueueRequest
  | ClearQueueRequest
  | GetQueueRequest
  | PlayItemRequest
  | VideoEndedRequest
  | SetSleepTimerRequest
  | GetSleepTimerRequest
  | CancelSleepTimerRequest
  | SetActiveTabRequest;

// --- Response types ---

export interface QueueUpdatedResponse {
  type: 'QUEUE_UPDATED';
  state: QueueState;
}

export interface SleepTimerUpdatedResponse {
  type: 'SLEEP_TIMER_UPDATED';
  state: SleepTimerState;
}

export interface PlayNextResponse {
  type: 'PLAY_NEXT';
  videoId: string;
  index: number;
}

export interface SleepTimerExpiredResponse {
  type: 'SLEEP_TIMER_EXPIRED';
}

export interface QueueEndedResponse {
  type: 'QUEUE_ENDED';
}

export type BroadcastMessage =
  | QueueUpdatedResponse
  | SleepTimerUpdatedResponse
  | PlayNextResponse
  | SleepTimerExpiredResponse
  | QueueEndedResponse;

// Helper to send a message to background
export function sendToBackground<T = unknown>(message: QueueMessage): Promise<T> {
  return chrome.runtime.sendMessage(message);
}

// Helper to broadcast to all YouTube tabs
export async function broadcastToYouTubeTabs(message: BroadcastMessage): Promise<void> {
  const tabs = await chrome.tabs.query({ url: '*://*.youtube.com/*' });
  for (const tab of tabs) {
    if (tab.id != null) {
      chrome.tabs.sendMessage(tab.id, message).catch(() => {
        // Tab may not have content script loaded
      });
    }
  }
}
