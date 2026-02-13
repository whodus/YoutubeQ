import { SELECTORS } from './selectors';
import type { QueueItem } from '../models';

type PartialQueueItem = Omit<QueueItem, 'id' | 'addedAt'>;

/** Extract video ID from a YouTube URL or href */
export function extractVideoId(href: string): string | null {
  try {
    const url = new URL(href, 'https://www.youtube.com');
    if (url.pathname === '/watch') {
      return url.searchParams.get('v');
    }
    // /shorts/VIDEO_ID
    const shortsMatch = url.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
    if (shortsMatch) return shortsMatch[1];
  } catch {
    // Try regex fallback for relative URLs
    const match = href.match(/[?&]v=([a-zA-Z0-9_-]+)/);
    if (match) return match[1];
  }
  return null;
}

/** Parse duration string like "12:34" or "1:23:45" to seconds */
export function parseDuration(text: string): number {
  const trimmed = text.trim();
  const parts = trimmed.split(':').map(Number);
  if (parts.some(isNaN)) return 0;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] || 0;
}

/** Format seconds to "H:MM:SS" or "M:SS" */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Format total seconds to "Xh Ym" */
export function formatTotalDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);

  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  if (m > 0) return `${m}m`;
  return '0m';
}

/** Extract video data from a renderer element (thumbnail card) */
export function extractFromRenderer(renderer: Element): PartialQueueItem | null {
  const linkEl = renderer.querySelector(SELECTORS.thumbnailLink) as HTMLAnchorElement | null;
  if (!linkEl) return null;

  const videoId = extractVideoId(linkEl.href);
  if (!videoId) return null;

  const titleEl = renderer.querySelector(SELECTORS.videoTitle);
  const title = titleEl?.textContent?.trim() || 'Unknown Title';

  const channelEl = renderer.querySelector(SELECTORS.channelName);
  const channelName = channelEl?.textContent?.trim() || 'Unknown Channel';

  const durationEl = renderer.querySelector(SELECTORS.durationBadge);
  const durationText = durationEl?.textContent?.trim() || '0:00';
  const durationSeconds = parseDuration(durationText);
  const durationFormatted = formatDuration(durationSeconds);

  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

  return {
    videoId,
    title,
    channelName,
    thumbnailUrl,
    durationSeconds,
    durationFormatted,
  };
}

/** Extract video data from the current watch page */
export function extractFromWatchPage(): PartialQueueItem | null {
  const url = new URL(window.location.href);
  const videoId = url.searchParams.get('v');
  if (!videoId) return null;

  const titleEl = document.querySelector(SELECTORS.watchTitle);
  const title = titleEl?.textContent?.trim() || 'Unknown Title';

  const channelEl = document.querySelector(SELECTORS.watchChannel);
  const channelName = channelEl?.textContent?.trim() || 'Unknown Channel';

  const durationEl = document.querySelector(SELECTORS.watchDuration);
  const durationText = durationEl?.textContent?.trim() || '0:00';
  const durationSeconds = parseDuration(durationText);
  const durationFormatted = formatDuration(durationSeconds);

  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

  return {
    videoId,
    title,
    channelName,
    thumbnailUrl,
    durationSeconds,
    durationFormatted,
  };
}
