import { useState, useEffect, useCallback } from 'preact/hooks';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Toast } from './components/Toast/Toast';
import { useQueue } from './hooks/useQueue';
import { useYouTubeNavigation } from './hooks/useYouTubeNavigation';
import { useSleepTimer } from './hooks/useSleepTimer';
import { injectThumbnailButtons } from './injectors/thumbnailInjector';
import { injectWatchPageButton } from './injectors/watchPageInjector';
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

  return (
    <div style={{ pointerEvents: 'none', position: 'fixed', inset: 0, zIndex: 9999 }}>
      {/* Toggle button */}
      <button
        onClick={() => setSidebarOpen((prev) => !prev)}
        style={{
          pointerEvents: 'auto',
          position: 'fixed',
          right: sidebarOpen ? '360px' : '0',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 9999,
          width: '32px',
          height: '64px',
          border: 'none',
          borderRadius: '8px 0 0 8px',
          background: '#ff0000',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          fontWeight: 'bold',
          fontFamily: 'Roboto, Arial, sans-serif',
          transition: 'right 0.3s ease',
          boxShadow: '-2px 0 8px rgba(0,0,0,0.3)',
        }}
        title="Toggle Queue (Shift+Q)"
      >
        <span>Q</span>
        {queue.state.items.length > 0 && (
          <span
            style={{
              fontSize: '10px',
              background: '#fff',
              color: '#ff0000',
              borderRadius: '50%',
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '2px',
            }}
          >
            {queue.state.items.length}
          </span>
        )}
      </button>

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
