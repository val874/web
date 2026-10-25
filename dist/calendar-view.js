// Date selection presentation; state changes remain in the app router.
export function createCalendarViews({state,dayInfo,hourlyPeaks={},formatDate}) {
function shiftMonth(month, amount) {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}
function calendarMonth(month, second = false) {
  const first = new Date(`${month}-01T12:00:00Z`);
  const year = first.getUTCFullYear();
  const number = first.getUTCMonth();
  const count = new Date(Date.UTC(year, number + 1, 0)).getUTCDate();
  const offset = first.getUTCDay();
  const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
  const start = state.calendarStart || state.rangeStart;
  const end = state.calendarStart ? null : state.day;
  const days = Array.from({ length: offset }, () => '<span class="calendar-blank"></span>').join('') + Array.from({ length: count }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    const edge = date === start || date === end;
    const between = state.calendarMode === 'range' && end && date > start && date < end;
    const info = dayInfo(date);
    const heat = info.count === null ? 'unknown' : info.count === 0 ? '0' : info.count <= 12 ? '1' : info.count <= 49 ? '2' : info.count <= 99 ? '3' : '4';
    const countLabel = info.kind === 'service' ? '1 member service case; no outage confirmed' : info.count === null ? 'no data' : info.count === 0 ? 'no outages' : `${info.count} open outages`;
    const peakLabel = hourlyPeaks[date] ? `; example hourly peak ${hourlyPeaks[date]}` : '';
    return `<button type="button" class="calendar-day heat-${heat} ${edge ? 'range-edge' : ''} ${between ? 'in-range' : ''}" data-calendar-date="${date}" aria-label="${formatDate(date)}: ${countLabel}${peakLabel}" title="${formatDate(date)} · ${countLabel}${peakLabel}" aria-pressed="${edge ? 'true' : 'false'}"><span>${i + 1}</span>${info.kind === 'service' ? '<small>1 case</small>' : info.count !== null ? `<small>${info.count}</small>` : ''}</button>`;
  }).join('');
  return `<div class="calendar-month ${second ? 'second-month' : ''}"><h3>${title}</h3><div class="calendar-weekdays">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => `<span>${day}</span>`).join('')}</div><div class="calendar-days">${days}</div></div>`;
}
function rangeCalendar() {
  if (!state.calendarOpen) return '';
  const visibleYear = Number(state.calendarMonth.slice(0, 4));
  const visibleMonth = Number(state.calendarMonth.slice(5));
  const monthOptions = Array.from({ length: 12 }, (_, index) => `<option value="${String(index + 1).padStart(2, '0')}" ${index + 1 === visibleMonth ? 'selected' : ''}>${new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1)))}</option>`).join('');
  const yearOptions = Array.from({ length: 7 }, (_, index) => visibleYear - 3 + index).map((year) => `<option value="${year}" ${year === visibleYear ? 'selected' : ''}>${year}</option>`).join('');
  return `<div class="range-popover" role="dialog" aria-label="Select date or range"><div class="range-popover-header"><div class="calendar-jump"><select id="calendar-month-select" aria-label="Calendar month">${monthOptions}</select><select id="calendar-year-select" aria-label="Calendar year">${yearOptions}</select></div><div class="calendar-navigation"><button type="button" data-calendar-shift="-1" aria-label="Previous month">‹</button><button type="button" data-calendar-shift="1" aria-label="Next month">›</button></div></div>${state.calendarStart ? `<p class="calendar-hint">${formatDate(state.calendarStart)} · choose end date</p>` : ''}<div class="calendar-months">${calendarMonth(state.calendarMonth)}</div><div class="calendar-popover-footer"><div class="calendar-mode" role="group" aria-label="Date selection mode"><button type="button" data-calendar-mode="day" class="${state.calendarMode === 'day' ? 'active' : ''}" aria-pressed="${state.calendarMode === 'day'}">Day</button><button type="button" data-calendar-mode="range" class="${state.calendarMode === 'range' ? 'active' : ''}" aria-pressed="${state.calendarMode === 'range'}">Range</button></div></div></div>`;
}


return {shiftMonth,calendarMonth,rangeCalendar};
}
