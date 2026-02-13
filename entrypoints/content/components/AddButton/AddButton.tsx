import { useState, useCallback } from 'preact/hooks';
import styles from './AddButton.module.css';
import { extractFromRenderer, extractFromWatchPage } from '@/lib/youtube/extractors';
import { sendToBackground } from '@/lib/messaging/messages';

interface ThumbnailAddButtonProps {
  renderer: Element;
  onAdded?: (title: string) => void;
}

export function ThumbnailAddButton({ renderer, onAdded }: ThumbnailAddButtonProps) {
  const [added, setAdded] = useState(false);

  const handleClick = useCallback(
    async (e: Event) => {
      e.preventDefault();
      e.stopPropagation();

      const data = extractFromRenderer(renderer);
      if (!data) return;

      await sendToBackground({ type: 'ADD_TO_QUEUE', item: data });
      setAdded(true);
      onAdded?.(data.title);

      setTimeout(() => setAdded(false), 1500);
    },
    [renderer, onAdded],
  );

  return (
    <button
      class={`${styles.addButton} ${added ? styles.added : ''}`}
      onClick={handleClick}
      title="Add to Queue"
    >
      {added ? '\u2713' : '+'}
    </button>
  );
}

interface WatchAddButtonProps {
  onAdded?: (title: string) => void;
}

export function WatchAddButton({ onAdded }: WatchAddButtonProps) {
  const [added, setAdded] = useState(false);

  const handleClick = useCallback(
    async (e: Event) => {
      e.preventDefault();
      e.stopPropagation();

      const data = extractFromWatchPage();
      if (!data) return;

      await sendToBackground({ type: 'ADD_TO_QUEUE', item: data });
      setAdded(true);
      onAdded?.(data.title);

      setTimeout(() => setAdded(false), 1500);
    },
    [onAdded],
  );

  return (
    <button
      class={`${styles.watchButton} ${added ? styles.added : ''}`}
      onClick={handleClick}
      title="Add to Queue"
    >
      <span class={styles.watchButtonIcon}>{added ? '\u2713' : '+'}</span>
      {added ? 'Added' : 'Queue'}
    </button>
  );
}
