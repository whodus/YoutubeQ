import { SELECTORS } from './selectors';

/** Get reference to the YouTube <video> element */
export function getVideoElement(): HTMLVideoElement | null {
  return document.querySelector(SELECTORS.watchPlayer) as HTMLVideoElement | null;
}

/** Pause the YouTube player */
export function pauseVideo(): boolean {
  const video = getVideoElement();
  if (video) {
    video.pause();
    return true;
  }
  return false;
}

/** Play the YouTube player */
export function playVideo(): boolean {
  const video = getVideoElement();
  if (video) {
    video.play();
    return true;
  }
  return false;
}

/** Navigate to a video using SPA-friendly link click */
export function navigateToVideo(videoId: string): void {
  const a = document.createElement('a');
  a.href = `/watch?v=${videoId}`;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * Listen for video ended event.
 * Returns cleanup function.
 * Re-acquires video element reference on each call since YouTube
 * can replace the element during SPA navigation.
 */
export function onVideoEnded(callback: () => void): () => void {
  let video: HTMLVideoElement | null = null;
  let observer: MutationObserver | null = null;

  const attach = () => {
    const el = getVideoElement();
    if (el && el !== video) {
      if (video) {
        video.removeEventListener('ended', callback);
      }
      video = el;
      video.addEventListener('ended', callback);
    }
  };

  // Try immediately
  attach();

  // Watch for the video element to appear/change
  observer = new MutationObserver(() => attach());
  observer.observe(document.body, { childList: true, subtree: true });

  return () => {
    if (video) {
      video.removeEventListener('ended', callback);
    }
    observer?.disconnect();
  };
}
