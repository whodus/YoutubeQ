import { useEffect, useRef } from 'preact/hooks';

export function useMutationObserver(
  target: Node | null,
  callback: MutationCallback,
  options: MutationObserverInit = { childList: true, subtree: true },
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!target) return;

    const observer = new MutationObserver((...args) => {
      callbackRef.current(...args);
    });
    observer.observe(target, options);

    return () => observer.disconnect();
  }, [target]);
}
