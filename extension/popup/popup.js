const switches = document.querySelectorAll('input[data-setting]');

for (const input of switches) {
  input.addEventListener('change', () => saveSetting(input.dataset.setting, input.checked));
}

watchSettings((settings) => {
  for (const input of switches) {
    input.checked = settings[input.dataset.setting];
    input.disabled = false;
  }
});
