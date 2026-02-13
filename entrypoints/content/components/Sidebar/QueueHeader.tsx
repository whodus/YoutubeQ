import type { QueueState } from '@/lib/models';
import { formatTotalDuration } from '@/lib/youtube/extractors';

interface QueueHeaderProps {
  state: QueueState;
  onClear: () => void;
  onClose: () => void;
}

export function QueueHeader({ state, onClear, onClose }: QueueHeaderProps) {
  const totalSeconds = state.items.reduce((sum, item) => sum + item.durationSeconds, 0);
  const totalFormatted = formatTotalDuration(totalSeconds);

  return (
    <div
      style={{
        padding: '16px',
        borderBottom: '1px solid var(--ytq-border, #e5e5e5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
    >
      <div>
        <h2
          style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 600,
            lineHeight: 1.3,
          }}
        >
          Queue
        </h2>
        <div
          style={{
            fontSize: '12px',
            color: 'var(--ytq-text-secondary, #606060)',
            marginTop: '2px',
          }}
        >
          {state.items.length} video{state.items.length !== 1 ? 's' : ''}
          {state.items.length > 0 && ` \u00B7 ${totalFormatted}`}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {state.items.length > 0 && (
          <button
            onClick={onClear}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--ytq-text-secondary, #606060)',
              cursor: 'pointer',
              fontSize: '12px',
              padding: '4px 8px',
              borderRadius: '4px',
              fontFamily: 'inherit',
            }}
            title="Clear queue"
          >
            Clear
          </button>
        )}
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--ytq-text, #0f0f0f)',
            cursor: 'pointer',
            fontSize: '20px',
            padding: '4px 8px',
            lineHeight: 1,
            fontFamily: 'inherit',
          }}
          title="Close sidebar"
        >
          {'\u2715'}
        </button>
      </div>
    </div>
  );
}
