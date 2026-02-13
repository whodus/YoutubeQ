import { useState, useEffect, useCallback } from 'preact/hooks';
import type { QueueState } from '@/lib/models';
import { DEFAULT_QUEUE_STATE } from '@/lib/models';
import type { QueueItem } from '@/lib/models';
import { sendToBackground } from '@/lib/messaging/messages';
import type { BroadcastMessage } from '@/lib/messaging/messages';

export interface QueueActions {
  state: QueueState;
  addItem: (item: Omit<QueueItem, 'id' | 'addedAt'>) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  reorder: (oldIndex: number, newIndex: number) => Promise<void>;
  clearQueue: () => Promise<void>;
  playItem: (index: number) => Promise<void>;
}

export function useQueue(): QueueActions {
  const [state, setState] = useState<QueueState>(DEFAULT_QUEUE_STATE);

  // Load initial state
  useEffect(() => {
    sendToBackground<QueueState>({ type: 'GET_QUEUE' }).then((s) => {
      if (s) setState(s);
    });
  }, []);

  // Subscribe to queue updates from background
  useEffect(() => {
    const listener = (message: BroadcastMessage) => {
      if (message.type === 'QUEUE_UPDATED') {
        setState(message.state);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const addItem = useCallback(
    async (item: Omit<QueueItem, 'id' | 'addedAt'>) => {
      await sendToBackground({ type: 'ADD_TO_QUEUE', item });
    },
    [],
  );

  const removeItem = useCallback(async (itemId: string) => {
    await sendToBackground({ type: 'REMOVE_FROM_QUEUE', itemId });
  }, []);

  const reorder = useCallback(
    async (oldIndex: number, newIndex: number) => {
      await sendToBackground({
        type: 'REORDER_QUEUE',
        oldIndex,
        newIndex,
      });
    },
    [],
  );

  const clearQueue = useCallback(async () => {
    await sendToBackground({ type: 'CLEAR_QUEUE' });
  }, []);

  const playItem = useCallback(async (index: number) => {
    // Get tab ID for multi-tab tracking
    const tabId = 0; // Will be resolved in background
    await sendToBackground({ type: 'PLAY_ITEM', index, tabId });
  }, []);

  return { state, addItem, removeItem, reorder, clearQueue, playItem };
}
