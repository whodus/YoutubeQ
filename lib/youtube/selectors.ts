// Centralized YouTube DOM selectors — single point of maintenance

// Video renderer elements (contain thumbnail, title, channel, duration)
export const SELECTORS = {
  // Renderer containers
  richItemRenderer: 'ytd-rich-item-renderer',
  videoRenderer: 'ytd-video-renderer',
  compactVideoRenderer: 'ytd-compact-video-renderer',
  gridVideoRenderer: 'ytd-grid-video-renderer',

  // All renderers combined
  allRenderers: [
    'ytd-rich-item-renderer',
    'ytd-video-renderer',
    'ytd-compact-video-renderer',
    'ytd-grid-video-renderer',
  ].join(', '),

  // Within renderers
  thumbnailLink: 'a#thumbnail',
  videoTitle: '#video-title',
  channelName: 'ytd-channel-name a, #channel-name a, .ytd-channel-name a',
  durationBadge:
    'ytd-thumbnail-overlay-time-status-renderer span#text, ' +
    'span.ytd-thumbnail-overlay-time-status-renderer',
  thumbnailImage: 'img#img, yt-image img',

  // Watch page
  watchPlayer: 'video.html5-main-video',
  watchTitle: 'h1.ytd-watch-metadata yt-formatted-string, h1.ytd-video-primary-info-renderer',
  watchChannel:
    'ytd-watch-metadata ytd-channel-name a, ' +
    '#owner-name a, ' +
    'ytd-video-owner-renderer ytd-channel-name a',
  watchActionBar:
    'ytd-watch-metadata #actions, ' +
    '#menu-container ytd-menu-renderer, ' +
    'ytd-video-primary-info-renderer #menu-container',
  watchDuration: '.ytp-time-duration',

  // Watch page sidebar (for suggestions)
  watchNextResults: 'ytd-watch-next-secondary-results-renderer',
  watchNextItems: 'ytd-watch-next-secondary-results-renderer ytd-compact-video-renderer',

  // Data attribute to mark injected elements
  injectedAttr: 'data-ytq-injected',
} as const;
