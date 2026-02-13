import type { Settings, SleepTimerState } from '../models';
import { DEFAULT_SETTINGS, DEFAULT_SLEEP_TIMER } from '../models';

const SETTINGS_KEY = 'youtubeq:settings';
const SLEEP_TIMER_KEY = 'youtubeq:sleep_timer';

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY);
  return result[SETTINGS_KEY] ?? { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await chrome.storage.local.set({ [SETTINGS_KEY]: updated });
  return updated;
}

export async function getSleepTimer(): Promise<SleepTimerState> {
  const result = await chrome.storage.local.get(SLEEP_TIMER_KEY);
  return result[SLEEP_TIMER_KEY] ?? { ...DEFAULT_SLEEP_TIMER };
}

export async function saveSleepTimer(state: SleepTimerState): Promise<SleepTimerState> {
  await chrome.storage.local.set({ [SLEEP_TIMER_KEY]: state });
  return state;
}

export async function resetSleepTimer(): Promise<SleepTimerState> {
  return saveSleepTimer({ ...DEFAULT_SLEEP_TIMER });
}
