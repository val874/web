import { escapeHtml } from './ui-utils.js?v=onboarding-weather-reveal232';
import { outageCardContents } from './outage-presentation.js?v=onboarding-weather-reveal232';

// Prioritize current interruption impact; completed incidents stay in their group.
export function compareOutageImpact(a, b) {
  if (!!a.restored !== !!b.restored) return Number(!!a.restored) - Number(!!b.restored);
  const impact = item => item.restored ? (item.restoredCount ?? item.meters) : (item.metersStillOut ?? item.meters);
  return impact(b) - impact(a) || a.title.localeCompare(b.title);
}

// Grid density follows the whole day, never the size of a status group.
export function outageQueue(items, {day, today, dateLabel, pageIndex = 0, pageSize = 24}) {
  const count = items.length;
  const density = count <= 1 ? 'single' : count <= 4 ? 'paired' : 'standard';
  const active = items.filter(item => !item.restored).sort(compareOutageImpact);
  const restored = items.filter(item => item.restored).sort(compareOutageImpact);
  const page = Math.min(pageIndex, Math.max(0, Math.ceil(count / pageSize) - 1));
  const visible = new Set([...active, ...restored].slice(page * pageSize, (page + 1) * pageSize));
  const quiet = !count || !active.length;
  const heading = count ? 'All service restored' : day === today ? 'All clear' : 'No outages recorded';
  const description = count ? `${count} ${count === 1 ? 'outage resolved' : 'outages resolved'} ${day === today ? 'today' : `for ${dateLabel}`}.`
    : day === today ? 'No outages reported today.' : `No outages recorded for ${dateLabel}.`;
  const group = (label, records) => records.some(item => visible.has(item)) ? `<section class="outage-queue-group" aria-label="${label} outages"><h2 class="outage-group-heading">${label}<span>${records.length}</span></h2><div class="quiet-cards">${records.filter(item => visible.has(item)).map(item => `<button class="quiet-outage outage-summary-card" data-incident="${escapeHtml(item.id)}" aria-label="Open ${escapeHtml(item.title)} outage">${outageCardContents(item)}</button>`).join('')}</div></section>` : '';
  return `<section class="quiet-dashboard queue-${density}" aria-label="Daily outage dashboard">${quiet ? `<div class="quiet-zero ${count ? 'all-restored' : ''}"><div class="quiet-zero-mark" aria-hidden="true">✓</div><h2>${heading}</h2><p>${escapeHtml(description)}</p></div>` : ''}${group('Active',active)}${group('Restored',restored)}</section>`;
}
