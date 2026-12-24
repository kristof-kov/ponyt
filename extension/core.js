const PonytCore = (() => {
  const DEFAULT_SETTINGS = Object.freeze({
    hideShorts: false,
    hideHomeFeed: false,
    hideRecommendations: false,
    hideComments: false,
    hideSidebar: false,
    hideTopicChips: false,
    hideCreateAndNotifications: false,
    videosPerRowDefault: true,
    videosPerRow: 4,
  });

  const VIDEOS_PER_ROW_MIN = 2;
  const VIDEOS_PER_ROW_MAX = 8;

  const PAGE_FLAG_PREFIX = 'data-ponyt-';

  const TOGGLE_PAGE_FLAGS = {
    hideShorts: `${PAGE_FLAG_PREFIX}hide-shorts`,
    hideHomeFeed: `${PAGE_FLAG_PREFIX}hide-home-feed`,
    hideRecommendations: `${PAGE_FLAG_PREFIX}hide-recommendations`,
    hideComments: `${PAGE_FLAG_PREFIX}hide-comments`,
    hideSidebar: `${PAGE_FLAG_PREFIX}hide-sidebar`,
    hideTopicChips: `${PAGE_FLAG_PREFIX}hide-topic-chips`,
    hideCreateAndNotifications: `${PAGE_FLAG_PREFIX}hide-create-and-notifications`,
  };

  const VIDEOS_PER_ROW_PAGE_FLAG = `${PAGE_FLAG_PREFIX}videos-per-row`;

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
    if (!Number.isFinite(value)) return DEFAULT_SETTINGS.videosPerRow;
    return Math.min(VIDEOS_PER_ROW_MAX, Math.max(VIDEOS_PER_ROW_MIN, Math.round(value)));
  }

  function pageFlags(settings) {
    const flags = {};
    for (const [toggle, flag] of Object.entries(TOGGLE_PAGE_FLAGS)) {
      if (settings[toggle]) flags[flag] = '';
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

  return { DEFAULT_SETTINGS, PAGE_FLAG_PREFIX, normalizeSettings, pageFlags, shortsRedirect, shouldBlockAutoplay };
})();

if (typeof module !== 'undefined') module.exports = PonytCore;
