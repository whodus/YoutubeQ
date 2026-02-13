import { useEffect, useRef } from 'preact/hooks';
import Sortable from 'sortablejs';
import styles from './Sidebar.module.css';
import { QueueHeader } from './QueueHeader';
import { QueueItemRow } from './QueueItem';
import { QueueFooter } from './QueueFooter';
import { EmptyState } from './EmptyState';
import { SuggestionsPanel } from '../Suggestions/SuggestionsPanel';
import type { QueueActions } from '../../hooks/useQueue';
import type { SleepTimerActions } from '../../hooks/useSleepTimer';
import { navigateToVideo } from '@/lib/youtube/playerControl';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  queue: QueueActions;
  sleepTimer: SleepTimerActions;
}

export function Sidebar({ open, onClose, queue, sleepTimer }: SidebarProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const sortableRef = useRef<Sortable | null>(null);
  const isDark =
    typeof document !== 'undefined' && document.documentElement.hasAttribute('dark');

  // Initialize SortableJS
  useEffect(() => {
    if (!listRef.current) return;

    sortableRef.current = Sortable.create(listRef.current, {
      animation: 150,
      handle: '.ytq-drag-handle',
      ghostClass: styles.sortableGhost,
      dragClass: styles.sortableDrag,
      onEnd(evt) {
        const { oldIndex, newIndex } = evt;
        if (oldIndex != null && newIndex != null && oldIndex !== newIndex) {
          queue.reorder(oldIndex, newIndex);
        }
      },
    });

    return () => {
      sortableRef.current?.destroy();
    };
  }, [queue.state.items.length]);

  const handleItemClick = (index: number) => {
    const item = queue.state.items[index];
    if (!item) return;
    queue.playItem(index);
    navigateToVideo(item.videoId);
  };

  return (
    <>
      {/* Overlay */}
      <div
        class={`${styles.overlay} ${open ? styles.open : ''}`}
        onClick={onClose}
      />

      {/* Sidebar panel */}
      <div
        class={`${styles.sidebar} ${open ? styles.open : ''} ${isDark ? styles.dark : styles.light}`}
      >
        <QueueHeader
          state={queue.state}
          onClear={queue.clearQueue}
          onClose={onClose}
        />

        {queue.state.items.length === 0 ? (
          <EmptyState />
        ) : (
          <div class={styles.queueList} ref={listRef}>
            {queue.state.items.map((item, index) => (
              <QueueItemRow
                key={item.id}
                item={item}
                index={index}
                isNowPlaying={index === queue.state.nowPlayingIndex}
                onRemove={queue.removeItem}
                onClick={handleItemClick}
              />
            ))}
          </div>
        )}

        <SuggestionsPanel queue={queue} />

        <QueueFooter sleepTimer={sleepTimer} />
      </div>
    </>
  );
}
