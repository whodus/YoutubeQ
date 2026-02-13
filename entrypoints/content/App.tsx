import { useState, useEffect, useCallback } from 'preact/hooks';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Toast } from './components/Toast/Toast';
import { useQueue } from './hooks/useQueue';
import { useYouTubeNavigation } from './hooks/useYouTubeNavigation';
import { useSleepTimer } from './hooks/useSleepTimer';
import { injectThumbnailButtons } from './injectors/thumbnailInjector';
import { injectWatchPageButton } from './injectors/watchPageInjector';
import { mountHeaderToggle } from './injectors/headerToggleInjector';
import { onVideoEnded, navigateToVideo, pauseVideo } from '@/lib/youtube/playerControl';
import { isWatchPage } from '@/lib/youtube/navigation';
import { sendToBackground } from '@/lib/messaging/messages';
import type { BroadcastMessage } from '@/lib/messaging/messages';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; key: number } | null>(null);
  const queue = useQueue();
  const sleepTimer = useSleepTimer();
  const url = useYouTubeNavigation();

  const showToast = useCallback((message: string) => {
    setToast({ message, key: Date.now() });
  }, []);

  // Inject buttons on navigation / DOM changes
  useEffect(() => {
    const cleanup = injectThumbnailButtons(showToast);
    return cleanup;
  }, [url, showToast]);

  useEffect(() => {
    if (isWatchPage(url)) {
      const cleanup = injectWatchPageButton(showToast);
      return cleanup;
    }
  }, [url, showToast]);

  // Video end detection & auto-advance
  useEffect(() => {
    if (!isWatchPage(url)) return;

    const cleanup = onVideoEnded(async () => {
      const tabId = await getTabId();
      if (tabId == null) return;

      const response = await sendToBackground<{
        action: string;
        videoId?: string;
      }>({
        type: 'VIDEO_ENDED',
        tabId,
      });

      if (response?.action === 'play_next' && response.videoId) {
        navigateToVideo(response.videoId);
      } else if (response?.action === 'sleep') {
        pauseVideo();
      }
    });

    return cleanup;
  }, [url]);

  // Register this tab as active when on watch page
  useEffect(() => {
    if (isWatchPage(url)) {
      getTabId().then((tabId) => {
        if (tabId != null) {
          sendToBackground({ type: 'SET_ACTIVE_TAB', tabId });
        }
      });
    }
  }, [url]);

  // Listen for sleep timer expiration and toggle sidebar from popup
  useEffect(() => {
    const listener = (message: BroadcastMessage & { type: string }) => {
      if (message.type === 'SLEEP_TIMER_EXPIRED') {
        pauseVideo();
      }
      if (message.type === 'TOGGLE_SIDEBAR') {
        setSidebarOpen((prev) => !prev);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  // Keyboard shortcut: Shift+Q to toggle sidebar
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === 'Q' &&
        e.shiftKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey
      ) {
        const active = document.activeElement;
        const isInput =
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement ||
          (active as HTMLElement)?.isContentEditable;
        if (!isInput) {
          e.preventDefault();
          setSidebarOpen((prev) => !prev);
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const cleanup = mountHeaderToggle(() => {
      setSidebarOpen((prev) => !prev);
    });
    return cleanup;
  }, [url]);

  return (
    <div style={{ pointerEvents: 'none', position: 'fixed', inset: 0, zIndex: 9999 }}>
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        queue={queue}
        sleepTimer={sleepTimer}
      />

      {/* Toast */}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  );
}

async function getTabId(): Promise<number | undefined> {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_TAB_ID' });
    return response;
  } catch {
    return undefined;
  }
}
