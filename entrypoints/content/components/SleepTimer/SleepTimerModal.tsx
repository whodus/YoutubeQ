import { useState } from 'preact/hooks';
import type { SleepTimerMode } from '@/lib/models';
import type { SleepTimerActions } from '../../hooks/useSleepTimer';
import styles from './SleepTimerModal.module.css';

interface SleepTimerModalProps {
  sleepTimer: SleepTimerActions;
  onClose: () => void;
}

const MODES: { mode: SleepTimerMode; label: string; hasValue: boolean; unit: string }[] = [
  { mode: 'after_queue', label: 'Stop when queue ends', hasValue: false, unit: '' },
  { mode: 'after_n_videos', label: 'Stop after', hasValue: true, unit: 'videos' },
  { mode: 'after_minutes', label: 'Stop after', hasValue: true, unit: 'minutes' },
];

export function SleepTimerModal({ sleepTimer, onClose }: SleepTimerModalProps) {
  const [selectedMode, setSelectedMode] = useState<SleepTimerMode>(
    sleepTimer.state.enabled ? sleepTimer.state.mode : 'after_queue',
  );
  const [value, setValue] = useState(
    sleepTimer.state.enabled ? sleepTimer.state.value : 3,
  );

  const handleSet = () => {
    sleepTimer.setTimer(selectedMode, value);
    onClose();
  };

  return (
    <div class={styles.backdrop} onClick={onClose}>
      <div class={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 class={styles.title}>Sleep Timer</h3>

        {MODES.map(({ mode, label, hasValue, unit }) => (
          <button
            key={mode}
            class={`${styles.modeOption} ${selectedMode === mode ? styles.selected : ''}`}
            onClick={() => setSelectedMode(mode)}
          >
            <div class={`${styles.radio} ${selectedMode === mode ? styles.checked : ''}`} />
            <span>{label}</span>
            {hasValue && selectedMode === mode && (
              <>
                <input
                  type="number"
                  class={styles.valueInput}
                  value={value}
                  min={1}
                  max={mode === 'after_minutes' ? 480 : 50}
                  onInput={(e) =>
                    setValue(Math.max(1, parseInt((e.target as HTMLInputElement).value) || 1))
                  }
                  onClick={(e) => e.stopPropagation()}
                />
                <span>{unit}</span>
              </>
            )}
          </button>
        ))}

        <div class={styles.actions}>
          <button class={styles.cancelBtn} onClick={onClose}>
            Cancel
          </button>
          <button class={styles.setBtn} onClick={handleSet}>
            Set Timer
          </button>
        </div>
      </div>
    </div>
  );
}
