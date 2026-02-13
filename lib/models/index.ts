export type { QueueItem } from './QueueItem';
export type { SleepTimerState, SleepTimerMode } from './SleepTimer';
export { DEFAULT_SLEEP_TIMER } from './SleepTimer';
export type { Settings } from './Settings';
export { DEFAULT_SETTINGS } from './Settings';

export interface QueueState {
  items: QueueItem[];
  nowPlayingIndex: number;
  activeTabId: number | null;
}

export const DEFAULT_QUEUE_STATE: QueueState = {
  items: [],
  nowPlayingIndex: -1,
  activeTabId: null,
};
