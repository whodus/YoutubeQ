import { render } from 'preact';
import { ThumbnailAddButton } from '../components/AddButton/AddButton';
import { SELECTORS } from '@/lib/youtube/selectors';

export function injectThumbnailButtons(showToast: (msg: string) => void): () => void {
  const processRenderer = (renderer: Element) => {
    if (renderer.getAttribute(SELECTORS.injectedAttr)) return;

    const thumbnail = renderer.querySelector(SELECTORS.thumbnailLink);
    if (!thumbnail) return;

    // Mark as injected
    renderer.setAttribute(SELECTORS.injectedAttr, 'true');

    // Create a container for our button
    const container = document.createElement('div');
    container.style.cssText = 'position:absolute;bottom:0;right:0;z-index:100;';
    container.className = 'ytq-add-btn-container';

    // Ensure thumbnail has relative positioning
    const thumbnailEl = thumbnail as HTMLElement;
    const computed = getComputedStyle(thumbnailEl);
    if (computed.position === 'static') {
      thumbnailEl.style.position = 'relative';
    }

    thumbnailEl.appendChild(container);

    const onAdded = (title: string) => {
      showToast(`Added "${title}" to queue`);
    };

    render(<ThumbnailAddButton renderer={renderer} onAdded={onAdded} />, container);
  };

  const processAll = () => {
    const renderers = document.querySelectorAll(SELECTORS.allRenderers);
    renderers.forEach(processRenderer);
  };

  // Process existing renderers
  processAll();

  // Watch for new renderers
  const observer = new MutationObserver(() => {
    processAll();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Also add hover listeners to show/hide buttons
  const style = document.createElement('style');
  style.textContent = `
    .ytq-add-btn-container button {
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    a#thumbnail:hover .ytq-add-btn-container button,
    ytd-thumbnail:hover .ytq-add-btn-container button {
      opacity: 1 !important;
    }
  `;
  document.head.appendChild(style);

  return () => {
    observer.disconnect();
    style.remove();
    // Clean up injected buttons
    document.querySelectorAll('.ytq-add-btn-container').forEach((el) => {
      render(null, el);
      el.remove();
    });
    document.querySelectorAll(`[${SELECTORS.injectedAttr}]`).forEach((el) => {
      el.removeAttribute(SELECTORS.injectedAttr);
    });
  };
}
