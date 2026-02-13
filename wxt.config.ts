import { defineConfig } from 'wxt';
import preact from '@preact/preset-vite';

export default defineConfig({
  extensionApi: 'chrome',
  vite: () => ({
    plugins: [preact()],
  }),
  manifest: {
    name: 'YoutubeQ — Video Queue',
    description: 'Build a video queue on YouTube with auto-advance, sleep timer, and suggestions.',
    permissions: ['storage', 'alarms', 'activeTab'],
    host_permissions: [
      '*://*.youtube.com/*',
      'https://www.googleapis.com/youtube/*',
    ],
    icons: {
      16: 'icons/icon-16.svg',
      32: 'icons/icon-32.svg',
      48: 'icons/icon-48.svg',
      128: 'icons/icon-128.svg',
    },
  },
});
