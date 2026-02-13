import { render } from 'preact';
import { WatchAddButton } from '../components/AddButton/AddButton';
import { SELECTORS } from '@/lib/youtube/selectors';
import { ensureAddButtonStyles } from './injectAddButtonStyles';

const WATCH_BTN_ID = 'ytq-watch-add-btn';

export function injectWatchPageButton(showToast: (msg: string) => void): () => void {
  ensureAddButtonStyles();

  let mounted = false;

  const inject = () => {
    if (mounted) return;
    if (document.getElementById(WATCH_BTN_ID)) return;

    // Find the action bar using multiple selectors
    const selectors = SELECTORS.watchActionBar.split(', ');
    let actionBar: Element | null = null;

    for (const sel of selectors) {
      actionBar = document.querySelector(sel.trim());
      if (actionBar) break;
    }

    if (!actionBar) return;

    mounted = true;

    const container = document.createElement('div');
    container.id = WATCH_BTN_ID;
    container.style.cssText = 'display:inline-flex;align-items:center;margin-left:8px;';

    // Detect dark mode for button styling
    const isDark = document.documentElement.hasAttribute('dark');
    container.style.setProperty('--ytq-btn-bg', isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)');
    container.style.setProperty('--ytq-btn-color', isDark ? '#fff' : '#0f0f0f');
    container.style.setProperty('--ytq-btn-hover-bg', isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)');

    actionBar.appendChild(container);

    const onAdded = (title: string) => {
      showToast(`Added "${title}" to queue`);
    };

    render(<WatchAddButton onAdded={onAdded} />, container);
  };

  // Try immediately, then observe for dynamic loading
  inject();

  const observer = new MutationObserver(() => {
    if (!mounted) inject();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return () => {
    observer.disconnect();
    const el = document.getElementById(WATCH_BTN_ID);
    if (el) {
      render(null, el);
      el.remove();
    }
    mounted = false;
  };
}
