import { useState } from 'preact/hooks';
import type { SleepTimerActions } from '../../hooks/useSleepTimer';
import { SleepTimerModal } from '../SleepTimer/SleepTimerModal';

interface QueueFooterProps {
  sleepTimer: SleepTimerActions;
}

export function QueueFooter({ sleepTimer }: QueueFooterProps) {
  const [showModal, setShowModal] = useState(false);
  const { state } = sleepTimer;

  const getTimerLabel = (): string => {
    if (!state.enabled) return 'Sleep timer';

    switch (state.mode) {
      case 'after_queue':
        return 'Stop after queue ends';
      case 'after_n_videos': {
        const remaining = state.value - state.videosWatched;
        return `${remaining} video${remaining !== 1 ? 's' : ''} remaining`;
      }
      case 'after_minutes': {
        if (state.startedAt) {
          const elapsed = Math.floor((Date.now() - state.startedAt) / 60000);
          const remaining = Math.max(0, state.value - elapsed);
          return `${remaining}m remaining`;
        }
        return `${state.value}m timer`;
      }
      default:
        return 'Sleep timer';
    }
  };

  return (
    <>
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--ytq-border, #e5e5e5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setShowModal(true)}
          style={{
            background: state.enabled ? 'rgba(255,0,0,0.1)' : 'none',
            border: state.enabled ? '1px solid rgba(255,0,0,0.3)' : '1px solid var(--ytq-border, #e5e5e5)',
            color: state.enabled ? '#ff0000' : 'var(--ytq-text-secondary, #606060)',
            cursor: 'pointer',
            fontSize: '12px',
            padding: '6px 12px',
            borderRadius: '16px',
            fontFamily: 'inherit',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>{'\uD83C\uDF19'}</span>
          {getTimerLabel()}
        </button>

        {state.enabled && (
          <button
            onClick={() => sleepTimer.cancelTimer()}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--ytq-text-secondary, #606060)',
              cursor: 'pointer',
              fontSize: '11px',
              padding: '4px 8px',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
        )}
      </div>

      {showModal && (
        <SleepTimerModal
          sleepTimer={sleepTimer}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
