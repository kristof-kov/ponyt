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

function watchShortsRedirect(settings) {
  if (settings.hideShorts) {
    document.addEventListener('yt-navigate-finish', redirectShorts);
    redirectShorts();
  } else {
    document.removeEventListener('yt-navigate-finish', redirectShorts);
  }
}

watchSettings((settings) => {
  currentSettings = settings;
  applyPageFlags(settings);
  watchShortsRedirect(settings);
});
