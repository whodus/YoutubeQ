import { useState, useEffect, useCallback } from 'preact/hooks';
import type { SleepTimerState, SleepTimerMode } from '@/lib/models';
import { DEFAULT_SLEEP_TIMER } from '@/lib/models';
import { sendToBackground } from '@/lib/messaging/messages';
import type { BroadcastMessage } from '@/lib/messaging/messages';

export interface SleepTimerActions {
  state: SleepTimerState;
  setTimer: (mode: SleepTimerMode, value: number) => Promise<void>;
  cancelTimer: () => Promise<void>;
}

export function useSleepTimer(): SleepTimerActions {
  const [state, setState] = useState<SleepTimerState>(DEFAULT_SLEEP_TIMER);

  useEffect(() => {
    sendToBackground<SleepTimerState>({ type: 'GET_SLEEP_TIMER' }).then((s) => {
      if (s) setState(s);
    });
  }, []);

  useEffect(() => {
    const listener = (message: BroadcastMessage) => {
      if (message.type === 'SLEEP_TIMER_UPDATED') {
        setState(message.state);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const setTimer = useCallback(async (mode: SleepTimerMode, value: number) => {
    await sendToBackground({
      type: 'SET_SLEEP_TIMER',
      enabled: true,
      mode,
      value,
    });
  }, []);

  const cancelTimer = useCallback(async () => {
    await sendToBackground({ type: 'CANCEL_SLEEP_TIMER' });
  }, []);

  return { state, setTimer, cancelTimer };
}
