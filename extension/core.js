const PonytCore = (() => {
  const DEFAULT_SETTINGS = Object.freeze({
    hideShorts: false,
    hideHomeFeed: false,
    hideRecommendations: false,
    hideComments: false,
    videosPerRowDefault: true,
    videosPerRow: 4,
  });

  const VIDEOS_PER_ROW_MIN = 2;
  const VIDEOS_PER_ROW_MAX = 8;

  const PAGE_FLAG_PREFIX = 'data-ponyt-';

  const TOGGLE_PAGE_FLAGS = {
    hideHomeFeed: `${PAGE_FLAG_PREFIX}hide-home-feed`,
    hideComments: `${PAGE_FLAG_PREFIX}hide-comments`,
  };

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
    return flags;
  }

  function isObject(value) {
    return typeof value === 'object' && value !== null;
  }

  return { DEFAULT_SETTINGS, PAGE_FLAG_PREFIX, normalizeSettings, pageFlags };
})();

if (typeof module !== 'undefined') module.exports = PonytCore;
