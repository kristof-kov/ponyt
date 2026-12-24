const root = document.documentElement;

let currentSettings = PonytCore.normalizeSettings({});

function applyPageFlags(settings) {
  const flags = PonytCore.pageFlags(settings);
  removeFlagsNotIn(flags);
  for (const [name, value] of Object.entries(flags)) {
    root.setAttribute(name, value);
  }
}

function removeFlagsNotIn(flags) {
  for (const name of root.getAttributeNames()) {
    if (name.startsWith(PonytCore.PAGE_FLAG_PREFIX) && !(name in flags)) {
      root.removeAttribute(name);
    }
  }
}

function redirectShorts() {
  const target = PonytCore.shortsRedirect(location.href, currentSettings);
  if (target) location.replace(target);
}


const AUTOPLAY_CANCEL_BUTTON = '#movie_player .ytp-autonav-endscreen-upnext-cancel-button';

function cancelAutoplay(event) {
  if (!event.target.matches('#movie_player video')) return;
  const playlistPlaying = new URLSearchParams(location.search).has('list');
  if (!PonytCore.shouldBlockAutoplay(currentSettings, { playlistPlaying })) return;
  clickWhenPresent(AUTOPLAY_CANCEL_BUTTON, { attempts: 20, intervalMs: 100 });
}

function clickWhenPresent(selector, { attempts, intervalMs }) {
  const element = document.querySelector(selector);
  if (element) element.click();
  else if (attempts > 1) setTimeout(() => clickWhenPresent(selector, { attempts: attempts - 1, intervalMs }), intervalMs);
}

function listenWhile(active, type, listener, capture = false) {
  if (active) document.addEventListener(type, listener, capture);
  else document.removeEventListener(type, listener, capture);
}

function resizePlayerOnLayoutChange(previous, settings) {
  /* the player only resizes its video on window resize, and the centered layout changes its width */
  if (previous.hideRecommendations !== settings.hideRecommendations) window.dispatchEvent(new Event('resize'));
}

watchSettings((settings) => {
  const previous = currentSettings;
  currentSettings = settings;
  applyPageFlags(settings);
  resizePlayerOnLayoutChange(previous, settings);
  listenWhile(settings.hideShorts, 'yt-navigate-finish', redirectShorts);
  listenWhile(settings.hideRecommendations, 'ended', cancelAutoplay, true);
  redirectShorts();
});
