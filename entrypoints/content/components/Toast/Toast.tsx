import { useEffect } from 'preact/hooks';
import styles from './Toast.module.css';

interface ToastProps {
  message: string;
  onDone: () => void;
}

export function Toast({ message, onDone }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2300);
    return () => clearTimeout(timer);
  }, [onDone]);

  return <div class={styles.toast}>{message}</div>;
}
