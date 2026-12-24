const root = document.documentElement;

const SETTINGS_CACHE_KEY = 'ponyt-settings';

let currentSettings = ponytCore.normalizeSettings({});

function cachedSettings() {
  try {
    return ponytCore.normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_CACHE_KEY)));
  } catch {
    return ponytCore.normalizeSettings({});
  }
}

function cacheSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings));
  } catch {}
}

function applyPageFlags(settings) {
  const flags = ponytCore.pageFlags(settings);
  removeFlagsNotIn(flags);
  for (const [name, value] of Object.entries(flags)) {
    root.setAttribute(name, value);
  }
}

function removeFlagsNotIn(flags) {
  for (const name of root.getAttributeNames()) {
    if (name.startsWith(ponytCore.PAGE_FLAG_PREFIX) && !(name in flags)) {
      root.removeAttribute(name);
    }
  }
}

function redirectShorts() {
  const target = ponytCore.shortsRedirect(location.href, currentSettings);
  if (target) location.replace(target);
}

function redirectShortsLink(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement && node.href);
  const target = link && ponytCore.shortsRedirect(link.href, currentSettings);
  if (!target) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  location.assign(target);
}

const AUTOPLAY_CANCEL_BUTTON = '#movie_player .ytp-autonav-endscreen-upnext-cancel-button';

function cancelAutoplay(event) {
  if (!event.target.matches('#movie_player video')) return;
  const playlistPlaying = new URLSearchParams(location.search).has('list');
  if (!ponytCore.shouldBlockAutoplay(currentSettings, { playlistPlaying })) return;
  clickWhenPresent(AUTOPLAY_CANCEL_BUTTON, { attempts: 20, intervalMs: 100 });
}

function clickWhenPresent(selector, { attempts, intervalMs }) {
  const element = document.querySelector(selector);
  if (element) element.click();
  else if (attempts > 1) setTimeout(() => clickWhenPresent(selector, { attempts: attempts - 1, intervalMs }), intervalMs);
}

function listenWhile(active, target, type, listener, capture = false) {
  if (active) target.addEventListener(type, listener, capture);
  else target.removeEventListener(type, listener, capture);
}

const LAYOUT_TOGGLES = ['hideRecommendations', 'hideSidebar'];

function resizeOnLayoutChange(previous, settings) {
  if (LAYOUT_TOGGLES.some((toggle) => previous[toggle] !== settings[toggle])) window.dispatchEvent(new Event('resize'));
}

function applySettings(settings) {
  const previous = currentSettings;
  currentSettings = settings;
  applyPageFlags(settings);
  resizeOnLayoutChange(previous, settings);
  listenWhile(settings.hideShorts, window, 'click', redirectShortsLink, true);
  listenWhile(settings.hideShorts, document, 'yt-navigate-finish', redirectShorts);
  listenWhile(settings.hideRecommendations, document, 'ended', cancelAutoplay, true);
  redirectShorts();
}

applySettings(cachedSettings());

watchSettings((settings) => {
  cacheSettings(settings);
  applySettings(settings);
});
