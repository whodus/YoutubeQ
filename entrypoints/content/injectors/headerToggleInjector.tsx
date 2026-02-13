import { render } from 'preact';
import { HeaderToggle } from '../components/HeaderToggle/HeaderToggle';
import { ensureHeaderToggleStyles } from './injectHeaderToggleStyles';

const CONTAINER_ID = 'ytq-header-toggle';

const END_SELECTORS = [
  'ytd-masthead #end',
  '#end.ytd-masthead',
  '#end',
];

const MENU_SELECTORS = [
  'ytd-topbar-menu-button-renderer',
  '#buttons ytd-topbar-menu-button-renderer',
];

function findEndContainer(): Element | null {
  for (const sel of END_SELECTORS) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}

function findMenuButton(end: Element): Element | null {
  for (const sel of MENU_SELECTORS) {
    const el = end.querySelector(sel);
    if (el) return el;
  }
  return null;
}

export function mountHeaderToggle(onToggle: () => void): () => void {
  ensureHeaderToggleStyles();

  const mount = () => {
    const end = findEndContainer();
    if (!end) return;

    let container = document.getElementById(CONTAINER_ID);
    if (!container) {
      container = document.createElement('div');
      container.id = CONTAINER_ID;
      container.style.cssText = 'display:inline-flex;align-items:center;margin:0 8px;';

      const menu = findMenuButton(end);
      if (menu && menu.parentElement) {
        menu.parentElement.insertBefore(container, menu);
      } else {
        end.appendChild(container);
      }
    }

    render(<HeaderToggle onToggle={onToggle} />, container);
  };

  mount();

  const observer = new MutationObserver(() => {
    if (!document.getElementById(CONTAINER_ID)) {
      mount();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  return () => {
    observer.disconnect();
    const container = document.getElementById(CONTAINER_ID);
    if (container) {
      render(null, container);
      container.remove();
    }
  };
}
