import { useState, useEffect, useCallback } from 'preact/hooks';
import styles from './SuggestionsPanel.module.css';
import { SELECTORS } from '@/lib/youtube/selectors';
import { extractFromRenderer } from '@/lib/youtube/extractors';
import { isWatchPage } from '@/lib/youtube/navigation';
import type { QueueActions } from '../../hooks/useQueue';
import type { QueueItem } from '@/lib/models';

type Suggestion = Omit<QueueItem, 'id' | 'addedAt'>;

interface SuggestionsPanelProps {
  queue: QueueActions;
}

export function SuggestionsPanel({ queue }: SuggestionsPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const fetchSuggestions = useCallback(() => {
    if (!isWatchPage()) {
      setSuggestions([]);
      return;
    }

    // Scrape YouTube's "Up Next" sidebar
    const renderers = document.querySelectorAll(SELECTORS.watchNextItems);
    const results: Suggestion[] = [];
    const existingIds = new Set(queue.state.items.map((i) => i.videoId));

    renderers.forEach((renderer) => {
      const data = extractFromRenderer(renderer);
      if (!data) return;
      // Filter: not already in queue, not Shorts (< 60s)
      if (existingIds.has(data.videoId)) return;
      if (data.durationSeconds > 0 && data.durationSeconds < 60) return;
      results.push(data);
    });

    setSuggestions(results.slice(0, 8));
  }, [queue.state.items]);

  useEffect(() => {
    // Delay to let YouTube load its recommendations
    const timer = setTimeout(fetchSuggestions, 1500);
    return () => clearTimeout(timer);
  }, [fetchSuggestions]);

  const handleAdd = useCallback(
    async (suggestion: Suggestion) => {
      await queue.addItem(suggestion);
      // Remove from suggestions
      setSuggestions((prev) => prev.filter((s) => s.videoId !== suggestion.videoId));
    },
    [queue],
  );

  if (suggestions.length === 0) return null;

  return (
    <div class={styles.container}>
      <div class={styles.header} onClick={() => setExpanded((v) => !v)}>
        <span>Suggestions ({suggestions.length})</span>
        <span class={`${styles.chevron} ${expanded ? styles.open : ''}`}>
          {'\u25BC'}
        </span>
      </div>

      {expanded && (
        <div class={styles.list}>
          {suggestions.map((s) => (
            <div key={s.videoId} class={styles.item}>
              <div class={styles.thumb}>
                <img src={s.thumbnailUrl} alt="" loading="lazy" />
              </div>
              <div class={styles.info}>
                <div class={styles.title} title={s.title}>
                  {s.title}
                </div>
                <div class={styles.channel}>{s.channelName}</div>
              </div>
              <button
                class={styles.addBtn}
                onClick={() => handleAdd(s)}
                title="Add to queue"
              >
                +
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
