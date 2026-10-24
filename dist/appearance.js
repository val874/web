export function normalizeAppearance(value = {}) {
  return {
    theme: ['light', 'dark', 'weather'].includes(value?.theme) ? value.theme : 'light',
    weather: ['clear', 'overcast', 'rain', 'neutral'].includes(value?.weather) ? value.weather : 'clear',
    motion: value?.motion !== false,
  };
}
export function applyAppearance(preference) {
  const dark = preference.theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#171b20' : '#fafaf9');
}
export function appearanceSettings(preference) {
  const options = [
    ['light', 'Light theme', 'A bright, neutral workspace.'],
    ['dark', 'Dark theme', 'A darker workspace with softer contrast.'],
    ['weather', 'Weather-dependent', 'Light appearance with weather across the workspace.'],
  ];
  return `<section class="account-appearance" aria-labelledby="appearance-heading"><h2 id="appearance-heading">Appearance</h2><fieldset class="theme-options"><legend>Choose your default theme</legend><div class="theme-options-grid">${options.map(([value, title, description]) => `<label class="theme-option"><input type="radio" name="appearance-theme" data-appearance="theme" value="${value}" ${preference.theme === value ? 'checked' : ''}><span class="theme-miniature theme-miniature-${value}" aria-hidden="true"><i></i><b></b><b></b></span><strong>${title}</strong><small>${description}</small></label>`).join('')}</div></fieldset>${preference.theme === 'weather' ? `<div class="weather-preferences"><div class="weather-preference-row"><label for="account-weather">Sample weather</label><select id="account-weather" data-appearance="weather">${[['clear','Clear'],['overcast','Overcast'],['rain','Rain'],['neutral','Unavailable']].map(([value,label]) => `<option value="${value}" ${preference.weather === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div><p>Mock selection for now. A territory weather connection can replace this later.</p><label class="weather-motion-setting"><input type="checkbox" data-appearance="motion" ${preference.motion ? 'checked' : ''}>Animate weather background</label></div>` : ''}<p class="appearance-saved">Changes save automatically for this prototype account.</p></section>`;
}
