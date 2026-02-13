type NavigationCallback = (url: string) => void;

/**
 * Triple-layer SPA navigation detection for YouTube:
 * 1. yt-navigate-finish (YouTube's custom event)
 * 2. History API interception
 * 3. URL polling fallback
 */
export function onYouTubeNavigate(callback: NavigationCallback): () => void {
  let lastUrl = location.href;
  const cleanups: (() => void)[] = [];

  const notify = () => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      callback(currentUrl);
    }
  };

  // Layer 1: YouTube's custom navigation event
  // This fires in the MAIN world, so we use a bridge via window message
  const bridgeScript = document.createElement('script');
  bridgeScript.textContent = `
    document.addEventListener('yt-navigate-finish', () => {
      window.postMessage({ type: 'YTQ_NAV_FINISH', url: location.href }, '*');
    });
  `;
  document.documentElement.appendChild(bridgeScript);
  bridgeScript.remove();

  const onMessage = (event: MessageEvent) => {
    if (event.data?.type === 'YTQ_NAV_FINISH') {
      lastUrl = event.data.url;
      callback(event.data.url);
    }
  };
  window.addEventListener('message', onMessage);
  cleanups.push(() => window.removeEventListener('message', onMessage));

  // Layer 2: History API interception
  const onPopState = () => notify();
  window.addEventListener('popstate', onPopState);
  cleanups.push(() => window.removeEventListener('popstate', onPopState));

  // Layer 3: URL polling fallback (1s interval)
  const pollInterval = setInterval(notify, 1000);
  cleanups.push(() => clearInterval(pollInterval));

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/** Check if current page is a watch page */
export function isWatchPage(url?: string): boolean {
  const u = url || location.href;
  try {
    return new URL(u).pathname === '/watch';
  } catch {
    return false;
  }
}
