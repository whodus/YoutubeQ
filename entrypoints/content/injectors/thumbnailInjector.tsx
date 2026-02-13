import { render } from 'preact';
import { ThumbnailAddButton } from '../components/AddButton/AddButton';
import { SELECTORS } from '@/lib/youtube/selectors';
import { ensureAddButtonStyles } from './injectAddButtonStyles';

export function injectThumbnailButtons(showToast: (msg: string) => void): () => void {
  ensureAddButtonStyles();

  const processRenderer = (renderer: Element) => {
    if (renderer.getAttribute(SELECTORS.injectedAttr)) return;

    const thumbnail = renderer.querySelector(SELECTORS.thumbnailLink);
    if (!thumbnail) return;

    // Mark as injected
    renderer.setAttribute(SELECTORS.injectedAttr, 'true');

    // Create a container for our button (outside the anchor to avoid navigation clashes)
    const container = document.createElement('div');
    container.style.cssText = 'position:absolute;top:6px;right:6px;z-index:999;pointer-events:auto;';
    container.className = 'ytq-add-btn-container';

    // Ensure renderer has relative positioning
    const rendererEl = renderer as HTMLElement;
    const computed = getComputedStyle(rendererEl);
    if (computed.position === 'static') {
      rendererEl.style.position = 'relative';
    }

    rendererEl.appendChild(container);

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

  return () => {
    observer.disconnect();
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
