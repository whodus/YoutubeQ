import { useState, useEffect } from 'preact/hooks';
import styles from './Popup.module.css';
import type { QueueState, SleepTimerState } from '@/lib/models';
import { DEFAULT_QUEUE_STATE, DEFAULT_SLEEP_TIMER } from '@/lib/models';
import { sendToBackground } from '@/lib/messaging/messages';
import { formatTotalDuration } from '@/lib/youtube/extractors';

export function Popup() {
  const [queue, setQueue] = useState<QueueState>(DEFAULT_QUEUE_STATE);
  const [timer, setTimer] = useState<SleepTimerState>(DEFAULT_SLEEP_TIMER);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    sendToBackground<QueueState>({ type: 'GET_QUEUE' }).then((s) => {
      if (s) setQueue(s);
    });
    sendToBackground<SleepTimerState>({ type: 'GET_SLEEP_TIMER' }).then((s) => {
      if (s) setTimer(s);
    });

    // Detect dark mode preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(prefersDark);
  }, []);

  const nowPlaying =
    queue.nowPlayingIndex >= 0 && queue.nowPlayingIndex < queue.items.length
      ? queue.items[queue.nowPlayingIndex]
      : null;

  const totalDuration = queue.items.reduce((sum, i) => sum + i.durationSeconds, 0);

  const openSidebar = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' });
    }
    window.close();
  };

  const clearQueue = async () => {
    await sendToBackground({ type: 'CLEAR_QUEUE' });
    setQueue({ ...DEFAULT_QUEUE_STATE });
  };

  return (
    <div class={`${styles.popup} ${isDark ? styles.dark : styles.light}`}>
      <div class={styles.header}>
        <div class={styles.logo}>Q</div>
        <div class={styles.title}>YoutubeQ</div>
      </div>

      <div class={styles.stats}>
        <div class={styles.stat}>
          <div class={styles.statValue}>{queue.items.length}</div>
          <div class={styles.statLabel}>Videos</div>
        </div>
        <div class={styles.stat}>
          <div class={styles.statValue}>
            {queue.items.length > 0 ? formatTotalDuration(totalDuration) : '--'}
          </div>
          <div class={styles.statLabel}>Total Time</div>
        </div>
        <div class={styles.stat}>
          <div class={styles.statValue}>{timer.enabled ? 'On' : 'Off'}</div>
          <div class={styles.statLabel}>Sleep Timer</div>
        </div>
      </div>

      {nowPlaying ? (
        <div class={styles.nowPlaying}>
          <div class={styles.nowPlayingThumb}>
            <img src={nowPlaying.thumbnailUrl} alt="" />
          </div>
          <div class={styles.nowPlayingInfo}>
            <div class={styles.nowPlayingTitle}>{nowPlaying.title}</div>
            <div class={styles.nowPlayingChannel}>{nowPlaying.channelName}</div>
          </div>
        </div>
      ) : (
        queue.items.length === 0 && (
          <div class={styles.emptyMsg}>
            No videos in queue. Visit YouTube and click the + button on any video.
          </div>
        )
      )}

      <div class={styles.actions}>
        <button class={styles.actionBtn} onClick={openSidebar}>
          Open Sidebar
        </button>
        {queue.items.length > 0 && (
          <button class={styles.actionBtn} onClick={clearQueue}>
            Clear Queue
          </button>
        )}
      </div>
    </div>
  );
}
