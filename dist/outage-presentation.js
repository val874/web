import {setLayoutValues} from './runtime-layout.js?v=prototype-core-type235';
import { deriveEtr, deriveEtrTimeline, normalizeEtrHistory, etrClockLabel } from './etr-model.js?v=prototype-core-type235';
import { workflowColumns } from './mock-data.js?v=prototype-core-type235';
import { escapeHtml } from './ui-utils.js?v=prototype-core-type235';

// Stateless, shared outage labels, ETR formatting, cards, and progress markup.
const workflowFor = item => item.restored ? 'restored' : item.workflow;
const workflowLabel = (id) => workflowColumns.find((column) => column.id === id)?.label || id;
const statusFor = (item, mobile = false) => mobile ? item.mobileStatus : item.status;
const outageState = item => item.caseType==='service'?'Under review':item.workflow==='awaiting'&&item.awaitingReason?`Awaiting ${item.awaitingReason[0].toUpperCase()+item.awaitingReason.slice(1)}`:workflowLabel(workflowFor(item));
const conditionBadges = item => [item.reopened?'Reopened':null].filter(Boolean).map(label=>`<span class="outage-state outage-condition">${label}</span>`).join('');
function estimateFor(item) {
 if(item.restorationEstimate)return item.restorationEstimate;
 return deriveEtr({history:normalizeEtrHistory([{at:item.etrUpdatedAt||item.asOf||'15:00',value:item.etr,basis:item.etrType}],{}),clock:item.asOf||'15:00',restorationOutcome:item.restored?'Fully restored':'Not restored',restoredAt:item.restoredAt});
}
const etrText = item => item.caseType==='service'?'ETR not applicable':estimateFor(item).label;
function etrRevision(item) {
  if (!item.previousEtr) return '';
  const previous = estimateMinutes(item.previousEtr);
  const current = estimateMinutes(item.etr);
  if (previous === null || current === null) return '';
  const delta = current - previous;
  if (delta === 0) return `Unchanged from ${item.previousEtr}`;
  return `${Math.abs(delta)} min ${delta < 0 ? 'earlier' : 'later'} than ${item.previousEtr}`;
}
const etrRevisionMarkup = (item) => etrRevision(item) ? `<small class="etr-revision">${etrRevision(item)}</small>` : '';
const compactEta = item => etrText(item);
const etrAccessible = (item) => `${compactEta(item)}${item.previousEtr ? `; previous ETR ${item.previousEtr}` : ''}`;
function journey(item, compact = false) {
 const timeline=deriveEtrTimeline({outageStart:item.outageStartedAt||item.detectedAt,clock:item.asOf||'15:00',estimate:estimateFor(item)});
 if(!timeline.visible)return '';
 const widths=[35,50,15];let offset=0;
 const segments=widths.map(width=>{const fill=timeline.percent===null?0:Math.max(0,Math.min(100,(timeline.percent-offset)/width*100));offset+=width;return `<span class="phase phase-${width}" data-elapsed="${fill}"></span>`;}).join('');
 return `<div class="journey etr-timeline ${compact?'journey-compact':''} ${timeline.pending?'is-pending':''} ${timeline.historical?'is-historical':''} ${timeline.expired?'is-overdue':''}" role="img" aria-label="${escapeHtml(timeline.label)}" title="${escapeHtml(timeline.label)}"><div class="phase-bar">${segments}${timeline.percent===null?'':`<span class="current" data-timeline-offset="${Math.min(99.5,timeline.percent)}"></span>`}</div></div>`;
}

function cardEtr(item) {
 const estimate=estimateFor(item);
 const source=estimate.source==='crew-reported'?'crew':estimate.source==='historical'?'historical':'predicted';
 const tone=estimate.displayType==='Restored'?'restored':estimate.condition==='pending'?'pending':estimate.condition==='expired'?'expired':source;
 const label=estimate.label;
 const history=estimate.history.map(e=>`${e.at}: ${e.value} (${e.etrSource || 'Pending'})`).join('; ');
 const detail=[estimate.detail,estimate.estimatedRestorationAt?estimate.estimatedRestorationFrom!==estimate.estimatedRestorationAt?`Estimated window: ${etrClockLabel(estimate.estimatedRestorationFrom)}–${etrClockLabel(estimate.estimatedRestorationAt)}`:`Restoration estimate: ${etrClockLabel(estimate.estimatedRestorationAt)}`:'',estimate.issuedAt?`Updated at ${estimate.issuedAt.slice(11,16)}`:'',history?`History: ${history}`:''].filter(Boolean).join(' · ');
 return `<span class="card-etr-info ${tone}" tabindex="0" role="button" data-etr-info="true" data-etr-type="${estimate.displayType}" aria-label="${escapeHtml(label+'. '+detail)}" aria-expanded="false"><span class="etr-current"><strong>${escapeHtml(label)}</strong></span><span class="card-etr-tooltip" role="tooltip">${escapeHtml(detail)}</span></span>`;
}
function mobilePinnedProgress(item,{map=false}={}) {
 return item.caseType==='service'?'':`<div class="mobile-pinned-summary ${map?'map-pinned-summary is-visible':''}" aria-label="Pinned outage summary" aria-hidden="${!map}">${outageProgress(item,{showStatus:true,compact:true})}</div>`;
}
function outageProgress(item, {showStatus=false, compact=false} = {}) {
  const members = item.restored ? `All ${(item.restoredCount ?? item.meters).toLocaleString()}${compact?'':' members'} restored` : compact ? `${(item.metersStillOut ?? item.meters).toLocaleString()} out` : item.initiallyPredicted ? `${item.metersStillOut} members out · ${item.meters} initially predicted` : item.restoredCount ? `${item.restoredCount} of ${item.meters} restored · ${item.metersStillOut} still out` : Number.isFinite(item.metersStillOut) && item.metersStillOut < item.meters
    ? `${item.metersStillOut.toLocaleString()} of ${item.meters.toLocaleString()} members still out`
    : `${(item.metersStillOut ?? item.meters).toLocaleString()} members out`;
  return `<div class="outage-card-progress"><div class="outage-card-etr ${item.etrType || 'unavailable'}"><span class="outage-progress-identity">${showStatus?`<span class="outage-state">${escapeHtml(outageState(item))}</span>${compact?'':conditionBadges(item)}`:''}<span class="outage-card-impact">${escapeHtml(members)}</span></span>${cardEtr(item)}</div>${journey(item, true)}</div>`;
}
function outageCardContents(item, headingTag = 'h3') {
  return `<div class="quiet-outage-top"><span class="outage-state">${escapeHtml(outageState(item))}</span>${conditionBadges(item)}</div><${headingTag}>${escapeHtml(item.title)}</${headingTag}><p class="outage-card-summary">${escapeHtml(statusFor(item))}</p>${outageProgress(item)}`;
}

function card(item, index) {
  return `<button class="incident-card outage-summary-card ${item.priority ? 'priority' : ''} ${index === 0 ? 'featured' : ''}" data-incident="${item.id}" aria-label="Open ${escapeHtml(item.title)} incident">${outageCardContents(item, 'h2')}</button>`;
}

function estimateMinutes(etr) {
  const match = etr.match(/\b(\d{1,2}):(\d{2})\b/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export { workflowFor, workflowLabel, statusFor, outageState, etrText, etrRevision, etrRevisionMarkup, compactEta, etrAccessible, journey, cardEtr, outageProgress, mobilePinnedProgress, outageCardContents, card, estimateMinutes };

// One summary shell for Overview and the same outage in a private chat context.
export function renderOutageSummary(item,{headline,narrative,clockControl='',actions='',map=''}={}){
 if(item.caseType==='service')return `<section class="detail-summary outage-summary-block" aria-label="Service case summary"><div class="outage-summary-heading"><h2>No network outage confirmed</h2></div><div class="outage-summary-facts"><span><strong>1</strong> member report</span></div><p>One member reports no power. The meter signal and nearby reports need review before this is classified as a network outage.</p></section>`;
 return `<section class="detail-summary outage-summary-block" aria-label="Outage summary">${clockControl}<div class="summary-layout"><div class="summary-copy"><p class="summary-operational-status">${escapeHtml(headline)}</p><p class="summary-narrative">${escapeHtml(narrative)}</p>${item.followUp?`<p class="summary-follow-up">${escapeHtml(item.followUp)}</p>`:''}${actions}</div><div class="summary-map-column">${map}</div></div><div class="summary-progress">${outageProgress(item,{showStatus:true})}</div></section>`;
}

export function mountOutageProgress(root){
 for(const phase of root.querySelectorAll('[data-elapsed]'))setLayoutValues(phase,{'--elapsed':`${Number(phase.dataset.elapsed)||0}%`});
 for(const marker of root.querySelectorAll('[data-timeline-offset]'))setLayoutValues(marker,{left:`${Number(marker.dataset.timelineOffset)||0}%`});
}
