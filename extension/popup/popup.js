const inputs = document.querySelectorAll('input[data-setting]');
const videosPerRowSlider = document.querySelector('input[data-setting="videosPerRow"]');
const videosPerRowOutput = videosPerRowSlider.parentElement.querySelector('output');

for (const input of inputs) {
  const isSlider = input.type === 'range';
  input.addEventListener(isSlider ? 'input' : 'change', () => {
    saveSetting(input.dataset.setting, isSlider ? Number(input.value) : input.checked);
  });
}

videosPerRowSlider.addEventListener('input', () => {
  videosPerRowOutput.value = videosPerRowSlider.value;
});

watchSettings((settings) => {
  for (const input of inputs) {
    if (input.type === 'range') input.value = settings[input.dataset.setting];
    else input.checked = settings[input.dataset.setting];
    input.disabled = false;
  }
  videosPerRowSlider.disabled = settings.videosPerRowDefault;
  videosPerRowOutput.value = settings.videosPerRow;
});
