export type SleepTimerMode =
  | 'after_queue'
  | 'after_n_videos'
  | 'after_minutes'
  | 'until_video'
  | 'at_time';

export interface SleepTimerState {
  enabled: boolean;
  mode: SleepTimerMode;
  value: number;
  videosWatched: number;
  startedAt: number | null;
}

export const DEFAULT_SLEEP_TIMER: SleepTimerState = {
  enabled: false,
  mode: 'after_queue',
  value: 3,
  videosWatched: 0,
  startedAt: null,
};
