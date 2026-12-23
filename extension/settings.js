function watchSettings(onSettings) {
  function load() {
    chrome.storage.sync.get(null, (stored) => {
      if (chrome.runtime.lastError) return;
      onSettings(PonytCore.normalizeSettings(stored));
    });
  }

  chrome.storage.onChanged.addListener((_changes, areaName) => {
    if (areaName === 'sync') load();
  });
  load();
}

function saveSetting(key, value) {
  chrome.storage.sync.set({ [key]: value });
}
