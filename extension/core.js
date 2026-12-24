const ponytCore = (() => {
  const TOGGLES = Object.freeze({
    hideShorts: 'Hide Shorts',
    hideHomeFeed: 'Hide Home Feed',
    hideRecommendations: 'Hide Recommendations',
    hideComments: 'Hide Comments',
    hideDescription: 'Hide Description',
    hideSidebar: 'Hide Sidebar',
    hideTopicChips: 'Hide Topic Chips',
    hideCreateAndNotifications: 'Hide Create and Notifications',
  });

  const VIDEOS_PER_ROW = Object.freeze({ min: 2, max: 8, initial: 3 });

  const DEFAULT_SETTINGS = Object.freeze({
    ...Object.fromEntries(Object.keys(TOGGLES).map((toggle) => [toggle, false])),
    videosPerRowDefault: true,
    videosPerRow: VIDEOS_PER_ROW.initial,
  });

  const PAGE_FLAG_PREFIX = 'data-ponyt-';

  const VIDEOS_PER_ROW_PAGE_FLAG = `${PAGE_FLAG_PREFIX}videos-per-row`;

  function togglePageFlag(toggle) {
    return PAGE_FLAG_PREFIX + toggle.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  }

  function normalizeSettings(stored) {
    const source = isObject(stored) ? stored : {};
    const settings = {};
    for (const [key, defaultValue] of Object.entries(DEFAULT_SETTINGS)) {
      const value = Object.hasOwn(source, key) ? source[key] : undefined;
      settings[key] = typeof value === typeof defaultValue ? value : defaultValue;
    }
    settings.videosPerRow = clampVideosPerRow(settings.videosPerRow);
    return settings;
  }

  function clampVideosPerRow(value) {
    if (!Number.isFinite(value)) return VIDEOS_PER_ROW.initial;
    return Math.min(VIDEOS_PER_ROW.max, Math.max(VIDEOS_PER_ROW.min, Math.round(value)));
  }

  function pageFlags(settings) {
    const flags = {};
    for (const toggle of Object.keys(TOGGLES)) {
      if (settings[toggle]) flags[togglePageFlag(toggle)] = '';
    }
    if (!settings.videosPerRowDefault) {
      flags[VIDEOS_PER_ROW_PAGE_FLAG] = String(clampVideosPerRow(settings.videosPerRow));
    }
    return flags;
  }

  const SHORTS_PATH = /^\/shorts\/([\w-]+)\/?$/;

  function shortsRedirect(url, settings) {
    if (!settings.hideShorts || !URL.canParse(url)) return null;
    const parsed = new URL(url);
    const match = SHORTS_PATH.exec(parsed.pathname);
    if (!match) return null;
    const params = new URLSearchParams([['v', match[1]], ...parsed.searchParams]);
    return `${parsed.origin}/watch?${params}${parsed.hash}`;
  }

  function shouldBlockAutoplay(settings, { playlistPlaying }) {
    return settings.hideRecommendations && !playlistPlaying;
  }

  function isObject(value) {
    return typeof value === 'object' && value !== null;
  }

  return {
    TOGGLES,
    VIDEOS_PER_ROW,
    DEFAULT_SETTINGS,
    PAGE_FLAG_PREFIX,
    normalizeSettings,
    pageFlags,
    shortsRedirect,
    shouldBlockAutoplay,
  };
})();

if (typeof module !== 'undefined') module.exports = ponytCore;
