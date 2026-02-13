import { render } from 'preact';
import App from './content/App';

export default defineContentScript({
  matches: ['*://*.youtube.com/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: 'youtubeq-ui',
      position: 'inline',
      zIndex: 9999,
      anchor: 'body',
      append: 'last',
      onMount(container) {
        render(<App />, container);
        return container;
      },
      onRemove(container) {
        render(null, container);
      },
    });

    ui.mount();
  },
});
