import styles from './HeaderToggle.module.css';

interface HeaderToggleProps {
  onToggle: () => void;
}

export function HeaderToggle({ onToggle }: HeaderToggleProps) {
  return (
    <button
      class={styles.button}
      onClick={onToggle}
      title="Toggle Queue (Shift+Q)"
      aria-label="Toggle Queue"
    >
      <svg class={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 6a1 1 0 0 1 1-1h10a1 1 0 1 1 0 2H8A1 1 0 0 1 7 6Zm0 6a1 1 0 0 1 1-1h10a1 1 0 1 1 0 2H8a1 1 0 0 1-1-1Zm-2 5a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1Z"
        />
      </svg>
    </button>
  );
}
