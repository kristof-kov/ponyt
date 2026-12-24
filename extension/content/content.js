const root = document.documentElement;

let currentSettings = PonytCore.normalizeSettings({});

function applyPageFlags(settings) {
  const flags = PonytCore.pageFlags(settings);
  removeFlagsNotIn(flags);
  for (const [name, value] of Object.entries(flags)) {
    root.setAttribute(name, value);
  }
  /* the player only resizes its video on window resize, and the centered layout changes its width */
  window.dispatchEvent(new Event('resize'));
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

function watchShortsRedirect(settings) {
  if (settings.hideShorts) {
    document.addEventListener('yt-navigate-finish', redirectShorts);
    redirectShorts();
  } else {
    document.removeEventListener('yt-navigate-finish', redirectShorts);
  }
}

const AUTOPLAY_CANCEL_BUTTON = '#movie_player .ytp-autonav-endscreen-upnext-cancel-button';

function cancelAutoplay(event) {
  if (!event.target.matches('#movie_player video')) return;
  const playlistPlaying = new URLSearchParams(location.search).has('list');
  if (!PonytCore.shouldBlockAutoplay(currentSettings, { playlistPlaying })) return;
  clickWhenPresent(AUTOPLAY_CANCEL_BUTTON, 20);
}

function clickWhenPresent(selector, attemptsLeft) {
  const element = document.querySelector(selector);
  if (element) element.click();
  else if (attemptsLeft > 0) setTimeout(() => clickWhenPresent(selector, attemptsLeft - 1), 100);
}

function watchAutoplay(settings) {
  if (settings.hideRecommendations) {
    document.addEventListener('ended', cancelAutoplay, true);
  } else {
    document.removeEventListener('ended', cancelAutoplay, true);
  }
}

watchSettings((settings) => {
  currentSettings = settings;
  applyPageFlags(settings);
  watchShortsRedirect(settings);
  watchAutoplay(settings);
});
