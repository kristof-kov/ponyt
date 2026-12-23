const root = document.documentElement;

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

watchSettings(applyPageFlags);
