// One decorative atmosphere at the workspace root; mock weather comes from Account.
export function applyWeatherAppearance(root, preference) {
  if (preference.theme !== 'weather') return;
  const surface = root.querySelector('.app-shell, .auth-shell');
  if (!surface) return;
  surface.dataset.weather = preference.weather;
  surface.dataset.weatherPlayback = !preference.motion || document.hidden ? 'paused' : 'running';
  surface.insertAdjacentHTML('afterbegin', '<div class="weather-atmosphere" aria-hidden="true"><span class="weather-haze"></span><span class="weather-detail"></span></div>');
}
