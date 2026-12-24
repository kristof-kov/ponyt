const toggleList = document.querySelector('#toggles');
const videosPerRowSlider = document.querySelector('#videos-per-row');
const videosPerRowOutput = videosPerRowSlider.parentElement.querySelector('output');
const videosPerRowDefault = document.querySelector('#videos-per-row-default');

const toggleInputs = Object.entries(ponytCore.TOGGLES).map(([toggle, label]) => {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.disabled = true;
  input.addEventListener('change', () => saveSetting(toggle, input.checked));
  const row = document.createElement('label');
  row.append(input, ` ${label}`);
  toggleList.append(row);
  return [toggle, input];
});

videosPerRowSlider.min = ponytCore.VIDEOS_PER_ROW.min;
videosPerRowSlider.max = ponytCore.VIDEOS_PER_ROW.max;

let unsavedVideosPerRow = null;

videosPerRowSlider.addEventListener('input', () => {
  videosPerRowOutput.value = videosPerRowSlider.value;
  unsavedVideosPerRow = Number(videosPerRowSlider.value);
  saveSetting('videosPerRow', unsavedVideosPerRow);
});

videosPerRowDefault.addEventListener('change', () => saveSetting('videosPerRowDefault', videosPerRowDefault.checked));

watchSettings((settings) => {
  for (const [toggle, input] of toggleInputs) {
    input.checked = settings[toggle];
    input.disabled = false;
  }
  videosPerRowDefault.checked = settings.videosPerRowDefault;
  videosPerRowDefault.disabled = false;
  videosPerRowSlider.disabled = settings.videosPerRowDefault;
  if (unsavedVideosPerRow !== null && settings.videosPerRow !== unsavedVideosPerRow) return;
  unsavedVideosPerRow = null;
  videosPerRowSlider.value = settings.videosPerRow;
  videosPerRowOutput.value = settings.videosPerRow;
});
