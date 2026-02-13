import { useState, useEffect } from 'preact/hooks';
import type { SleepTimerMode } from '@/lib/models';
import type { SleepTimerActions } from '../../hooks/useSleepTimer';
import type { QueueItem } from '@/lib/models';
import styles from './SleepTimerModal.module.css';

interface SleepTimerModalProps {
  sleepTimer: SleepTimerActions;
  items: QueueItem[];
  onClose: () => void;
}

const MODES: { mode: SleepTimerMode; label: string; hasValue: boolean; unit: string }[] = [
  { mode: 'after_queue', label: 'Play until end of queue', hasValue: false, unit: '' },
  { mode: 'until_video', label: 'Play until this video', hasValue: true, unit: '' },
  { mode: 'after_minutes', label: 'Stop after timer', hasValue: true, unit: 'minutes' },
  { mode: 'at_time', label: 'Stop at time (alarm)', hasValue: true, unit: '' },
];

export function SleepTimerModal({ sleepTimer, items, onClose }: SleepTimerModalProps) {
  const [selectedMode, setSelectedMode] = useState<SleepTimerMode>(
    sleepTimer.state.enabled ? sleepTimer.state.mode : 'after_queue',
  );
  const [value, setValue] = useState(
    sleepTimer.state.enabled ? sleepTimer.state.value : 3,
  );
  const [timeValue, setTimeValue] = useState(() => {
    const hours = Math.floor(value / 60)
      .toString()
      .padStart(2, '0');
    const minutes = (value % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  });

  useEffect(() => {
    if (selectedMode !== 'at_time') return;
    if (timeValue && timeValue.includes(':')) return;
    const now = new Date();
    const nextHour = (now.getHours() + 1) % 24;
    setTimeValue(`${nextHour.toString().padStart(2, '0')}:00`);
  }, [selectedMode, timeValue]);

  const handleSet = () => {
    if (selectedMode === 'until_video' && items.length === 0) {
      return;
    }

    if (selectedMode === 'until_video') {
      const clamped = Math.min(value, Math.max(0, items.length - 1));
      sleepTimer.setTimer(selectedMode, clamped);
      onClose();
      return;
    }

    if (selectedMode === 'at_time') {
      const [hh, mm] = timeValue.split(':').map((part) => parseInt(part, 10) || 0);
      const minutesTotal = Math.min(23, Math.max(0, hh)) * 60 + Math.min(59, Math.max(0, mm));
      sleepTimer.setTimer(selectedMode, minutesTotal);
      onClose();
      return;
    }

    sleepTimer.setTimer(selectedMode, value);
    onClose();
  };

  return (
    <div class={styles.backdrop} onClick={onClose}>
      <div class={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 class={styles.title}>Queue End Settings</h3>

        {MODES.map(({ mode, label, hasValue, unit }) => (
          <button
            key={mode}
            class={`${styles.modeOption} ${selectedMode === mode ? styles.selected : ''}`}
            onClick={() => setSelectedMode(mode)}
          >
            <div class={`${styles.radio} ${selectedMode === mode ? styles.checked : ''}`} />
            <span>{label}</span>
            {hasValue && selectedMode === mode && mode === 'until_video' && (
              <select
                class={styles.valueInput}
                value={Math.min(value, Math.max(0, items.length - 1))}
                onChange={(e) => setValue(parseInt((e.target as HTMLSelectElement).value, 10))}
                onClick={(e) => e.stopPropagation()}
                disabled={items.length === 0}
              >
                {items.length === 0 && <option value={0}>No videos in queue</option>}
                {items.map((item, index) => (
                  <option value={index} key={item.id}>
                    {index + 1}. {item.title}
                  </option>
                ))}
              </select>
            )}
            {hasValue && selectedMode === mode && mode === 'at_time' && (
              <input
                type="time"
                class={styles.valueInput}
                value={timeValue}
                onInput={(e) => setTimeValue((e.target as HTMLInputElement).value)}
                onClick={(e) => e.stopPropagation()}
              />
            )}
            {hasValue &&
              selectedMode === mode &&
              mode !== 'until_video' &&
              mode !== 'at_time' && (
              <>
                <input
                  type="number"
                  class={styles.valueInput}
                  value={value}
                  min={1}
                  max={
                    mode === 'after_minutes'
                      ? 480
                      : items.length > 0
                        ? items.length
                        : 50
                  }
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
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
