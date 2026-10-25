import {createMapLibraryLoader} from './map-library.js?v=prototype-core-type235';
import {setLayoutValues} from './runtime-layout.js?v=prototype-core-type235';
import {mapRenderKey} from './render-lifecycle.js?v=prototype-core-type235';
import { networkPanel, utilitySymbol } from './network-view.js?v=prototype-core-type235';
import { crewMapContent, mapFocusPoints, geographicEdges } from './map-content.js?v=prototype-core-type235';
import { currentDate } from './mock-data.js?v=prototype-core-type235';
import { lifecycles, equipmentFor, membersFor, minutes, displayTime } from './outage-model.js?v=prototype-core-type235';
import { statusFor, mobilePinnedProgress } from './outage-presentation.js?v=prototype-core-type235';
import { escapeHtml } from './ui-utils.js?v=prototype-core-type235';

// One Leaflet lifecycle shared by queue, summary preview, map tab, and chat panel.
// Callbacks read current app state; the module owns its map and playback resources.
export function createMapWorkspace({ state, incidents, selected, dayIncidents, render, header, formatRange, modelEvents, selectEquipment }) {
const mapCenter = [35.9808, -78.5126];
const demoLocations = [
  [36.0018, -78.5295], [35.9569, -78.4898], [35.9812, -78.5523], [35.9964, -78.4753],
  [35.9684, -78.5351], [35.9449, -78.5177], [35.9873, -78.4924], [35.9722, -78.4641],
];
const demoFeeders = [
  { name: 'North feeder', path: [[36.010, -78.561], [36.001, -78.529], [35.997, -78.476]] },
  { name: 'Central feeder', path: [[35.990, -78.558], [35.981, -78.512], [35.978, -78.459]] },
  { name: 'South feeder', path: [[35.966, -78.555], [35.956, -78.515], [35.947, -78.470]] },
];
const demoTruckRoutes = [
  { name: 'Truck 357', start: [35.960, -78.558], end: [36.0018, -78.5295] },
  { name: 'Crew 2', start: [35.945, -78.523], end: [35.9569, -78.4898] },
  { name: 'Crew 4', start: [35.975, -78.472], end: [35.9964, -78.4753] },
];
const faultSearchExample = {
  unknown: {
    feeder: 'Feeder F-07 · Wake Forest', crew: 'Crew 3',
    candidates: [
      { id: 'A', name: 'Transformer T-14', evidence: 'AMI last-gasp reports cluster near this branch.', gap: 'Faulted equipment still needs field confirmation.' },
      { id: 'B', name: 'Transformer T-19', evidence: 'This branch also crosses the measured distance band.', gap: 'No monitored fault indicator or meter cluster confirms it.' },
    ],
  },
};
function faultSearchGeometry(item) {
  const [lat, lng] = locationFor(item);
  const point = (north, east) => [lat + north, lng + east];
  return {
    feeder: [point(-.0030, -.0090), point(-.0013, -.0045), point(0, 0)],
    A: [point(0, 0), point(.0025, .0035), point(.0052, .0070)],
    B: [point(0, 0), point(-.0024, .0038), point(-.0050, .0070)],
    crew: point(-.0009, -.0020),
    transformerA: point(.0038, .0052),
    transformerB: point(-.0037, .0054),
  };
}
function weatherMoments() {
  const start = Date.parse(`${state.rangeStart}T00:00:00Z`);
  const end = Date.parse(`${state.day}T23:00:00Z`);
  const days = Math.round((Date.parse(`${state.day}T00:00:00Z`) - start) / 86400000) + 1;
  const hours = days === 1 ? 1 : days <= 3 ? 3 : days <= 14 ? 6 : days <= 60 ? 24 : 24 * Math.ceil(days / 60);
  const step = hours * 3600000;
  const result = [];
  for (let time = start; time <= end; time += step) result.push(new Date(time));
  if (result.at(-1)?.getTime() !== end) result.push(new Date(end));
  return result;
}
const weatherMoment = () => weatherMoments()[Math.min(state.stormStep, weatherMoments().length - 1)];
const weatherMomentLabel = (date) => `${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date)} · ${String(date.getUTCHours()).padStart(2, '0')}:00`;
const weatherRiskIndex = () => Math.min(2, Math.floor((state.stormStep / Math.max(1, weatherMoments().length - 1)) * 3));
const feederRisk = (index) => weatherRiskIndex() === index ? 'High' : 'Watch';
const library=createMapLibraryLoader({document,window});
let mapRequest=0;
let liveMap = null;
let renderKey=null;
let assetMarker = null;
let liveMapOverlays = null;
let faultMapSegments = null;
let mapCamera = null;
let weatherPlayback = null;
let networkPanelObserver = null;
let refreshSelection = null;
let mapInstanceSequence = 0;
function focusFaultCandidate(id) {
  if (!faultSearchExample[selected().id]?.candidates.some((candidate) => candidate.id === id)) return;
  state.focusedFaultCandidate = id;
  document.querySelectorAll('[data-fault-candidate]').forEach((button) => {
    const active = button.dataset.faultCandidate === id;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  Object.entries(faultMapSegments || {}).forEach(([key, line]) => line.setStyle({ color: selected().restoredCount && key==='A' ? '#62806c' : key === id ? '#1c1917' : '#78716c', weight: key === id ? 7 : 5, opacity: key === id ? 1 : .85, dashArray: '5 7' }));
  fitAssetMap();
}
function stopWeatherPlayback() {
  if (weatherPlayback) window.clearInterval(weatherPlayback);
  weatherPlayback = null;
  const button = document.querySelector('[data-action="map-play"]');
  if (button) { button.textContent = 'Play'; button.setAttribute('aria-label', 'Play map timeline'); }
}
function locationFor(item) {
  if(item.coordinates)return item.coordinates;
  const match = incidents.findIndex((sample) => item.id === sample.id || item.title.includes(sample.title));
  return demoLocations[Math.max(0, match) % demoLocations.length];
}
function storm(outageOnly = false) {
  const item = outageOnly ? selected() : null;
  const future = state.day > currentDate;
  const kind = state.rangeStart <= currentDate && future ? 'Replay + forecast' : future ? 'Forecast scenario' : 'Timeline replay';
  const moments = weatherMoments();
  const first = moments[0];
  const middle = moments[Math.floor((moments.length - 1) / 2)];
  const last = moments.at(-1);
  const tickLabel = (date) => state.rangeStart === state.day ? `${String(date.getUTCHours()).padStart(2, '0')}:00` : weatherMomentLabel(date);
  return `<section class="map-workspace" aria-label="${outageOnly ? `${escapeHtml(item.title)} map` : 'Outage map'}">
    <div id="territory-map" role="application" aria-label="Interactive map of the Wake Forest area"></div>
    ${outageOnly ? `<div class="map-top-left map-outage-summary"><div class="map-asset-location"><b>Location & asset</b><span>Heritage / Wake Forest · Feeder 5</span><span>Pole 1840-31-0008 · near Rogers Road</span></div><details class="map-asset-history"><summary>Asset history</summary><p>5 outages in 2 years: 4 tree, 1 lightning. Historical context does not establish this fault’s cause.</p></details></div>` : ''}
    <div class="map-timeline"><div class="map-timeline-heading"><button type="button" data-action="map-play" aria-label="Play map timeline">Play</button><strong>${kind}</strong><span id="map-time-value">${weatherMomentLabel(weatherMoment())}</span></div><div class="map-timeline-sources" aria-label="Synchronized map layers"><span>Weather</span><span>Trucks</span><span>Outages</span></div><input id="storm-progress" type="range" min="0" max="${moments.length - 1}" step="1" value="${state.stormStep}" aria-label="Map timeline from ${formatRange()}" aria-valuetext="${weatherMomentLabel(weatherMoment())}"/><div class="map-time-labels"><span>${tickLabel(first)}</span><span>${tickLabel(middle)}</span><span>${tickLabel(last)}</span></div></div>
  </section>`;
}
function elementIsPreview(){return !!document.querySelector('#asset-location-map')?.closest('.summary-location-map');}
function elementMapPadding() { return document.querySelector('#asset-location-map')?.closest('.summary-location-map') ? [28,28] : window.innerWidth<=700?[95,110]:[110,140]; }
function fitAssetMap() {
  if (!liveMap || !document.querySelector('#asset-location-map')) return;
  const item = selected();
  const member=membersFor(item).find(m=>m.id===state.memberSelection);
  if(member?.coordinates){liveMap.setView(member.coordinates,17,{animate:false});return;}
  const search = faultSearchExample[item.id];
  if (!search) {
    const content=crewMapContent(item),full=!elementIsPreview();
    const points=full?mapFocusPoints(content,state.mapSelectedAsset||content.defaultAssetId,{initial:true}):content.nodes.map(node=>node.point).filter(Boolean);
    if(points.length){
      const panelHeight=full?(document.querySelector('.map-network-panel')?.offsetHeight||0):0;
      liveMap.fitBounds(window.L.latLngBounds(points),{paddingTopLeft:full?[28,76]:elementMapPadding(),paddingBottomRight:full?[28,panelHeight+38]:elementMapPadding(),maxZoom:16,animate:false});
    }else liveMap.setView(locationFor(item),16,{animate:false});
    return;
  }
  const geometry = faultSearchGeometry(item);
  const candidate = state.focusedFaultCandidate;
  const points = candidate && geometry[candidate] ? [...geometry[candidate], geometry.crew, geometry.transformerA, geometry.transformerB] : [...geometry.A, ...geometry.B, geometry.crew];
  liveMap.fitBounds(window.L.latLngBounds(points), { padding: elementMapPadding(), maxZoom: 16, animate: false });
}
function setAssetMapInteraction(expanded) {
  if (!liveMap) return;
  for (const name of ['dragging', 'touchZoom', 'doubleClickZoom', 'boxZoom', 'keyboard']) liveMap[name]?.[expanded ? 'enable' : 'disable']();
}
function disposeMap(){
 mapRequest++;stopWeatherPlayback();networkPanelObserver?.disconnect();networkPanelObserver=null;refreshSelection=null;
 if(liveMap){mapCamera={center:liveMap.getCenter(),zoom:liveMap.getZoom()};liveMap.remove();}
 liveMap=liveMapOverlays=assetMarker=null;renderKey=null;
}
function initializeMap() {
  const request=++mapRequest;
  const element = document.querySelector('#territory-map, #asset-location-map');
  if (!element) {disposeMap();return;}
  if(!library.ready){
   element.setAttribute('aria-busy','true');
   library.load().then(()=>{if(request===mapRequest&&element.isConnected)initializeMap();}).catch(()=>{if(request===mapRequest&&element.isConnected){element.removeAttribute('aria-busy');element.innerHTML='<p class="map-load-error">Map tiles could not load. Check your connection and reload this page.</p>';}});
   return;
  }
  element.removeAttribute('aria-busy');
  const item=selected(),asset=element.id==='asset-location-map';
  const nextKey=mapRenderKey({elementId:element.id,preview:!!element.closest('.summary-location-map'),item,content:asset?crewMapContent(item):null,day:state.day,rangeStart:state.rangeStart,incidents:asset?null:dayIncidents(),layers:state.mapLayers});
  if(liveMap&&renderKey===nextKey){
   const container=liveMap.getContainer();if(element!==container)element.replaceWith(container);
   refreshSelection?.({});
   requestAnimationFrame(()=>liveMap?.invalidateSize());
   return;
  }
  disposeMap();renderKey=nextKey;
  if (!window.L) { element.innerHTML = '<p class="map-load-error">Map tiles could not load. Check your connection and reload this page.</p>'; return; }
  const L = window.L;
  if (element.id === 'asset-location-map') {
    element.dataset.mapInstance=String(++mapInstanceSequence);
    const item = selected();
    const search = faultSearchExample[item.id];
    const geometry = search ? faultSearchGeometry(item) : null;
    liveMap = L.map(element, { zoomControl: false, scrollWheelZoom: false }).setView(locationFor(item), 14);
    L.control.zoom({ position: 'bottomright' }).addTo(liveMap);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(liveMap);
    faultMapSegments = null;
    if (search) {
      const selectedCandidate = state.focusedFaultCandidate || item.primaryCandidate || 'A';
      faultMapSegments = {};

      search.candidates.forEach((candidate) => {
        const active = candidate.id === selectedCandidate;

        const transformer = candidate.id === 'A' ? geometry.transformerA : geometry.transformerB;
        const label = candidate.name.replace(/^Transformer /, '');
        L.marker(transformer, { icon: L.divIcon({ className: 'fault-asset-pin', html: `<b>${candidate.id}</b><span>${escapeHtml(label)}</span>`, iconSize: [76, 28], iconAnchor: [38, 14] }) }).addTo(liveMap).on('click', () => {state.focusedFaultCandidate=candidate.id;selectEquipment(candidate.id==='A'?'T-14':'T-19');});
      });
      if(!lifecycles[item.id] || minutes(item.asOf)>=minutes('13:25'))L.marker(geometry.crew,{title:'Crew 3 · reported work area',icon:L.divIcon({className:'map-crew-symbol',html:utilitySymbol('Crew'),iconSize:[24,24],iconAnchor:[12,12]})}).addTo(liveMap);
      fitAssetMap();
      assetMarker = null;
    } else if(!equipmentFor(item).length) assetMarker = L.circleMarker(locationFor(item), { radius: 10, color: '#fff', weight: 3, fillColor: '#1c1917', fillOpacity: 1 }).addTo(liveMap).bindPopup(`${escapeHtml(item.title)} · approximate search location; fault pin not confirmed`);
    const content=crewMapContent(item),full=!element.closest('.summary-location-map');
    const deviceMarkers=new Map(),memberLayer=L.layerGroup().addTo(liveMap);
    const drawMember=()=>{
      memberLayer.clearLayers();const member=membersFor(item).find(m=>m.id===state.memberSelection);
      if(!member?.coordinates||!full)return;
      L.circleMarker(member.coordinates,{radius:18,color:'#1c1917',weight:2,fillColor:'#fff',fillOpacity:.65}).addTo(memberLayer);
      L.marker(member.coordinates,{icon:L.divIcon({className:'member-service-pin',html:'<span aria-hidden="true">⌂</span>',iconSize:[30,30],iconAnchor:[15,15]}),title:`Service location · ${member.name}`,alt:`Service location · ${member.name}`}).addTo(memberLayer).bindTooltip(`Service location · ${escapeHtml(member.name)}`,{permanent:true,direction:'top',offset:[0,-18]});
    };
    const colors={restored:'#52775e',affected:'#1c1917',suspected:'#9a6b32',context:'#78716c'};
    const edgeLayers=geographicEdges(content).map(edge=>({edge,line:L.polyline(edge.points,{color:colors[edge.state],weight:edge.state==='affected'?4:2.5,opacity:edge.state==='restored' ? .4 : .85,dashArray:edge.recorded?null:'6 7'}).addTo(liveMap)}));
    if(content.work?.point)L.marker(content.work.point,{title:`${content.work.label} · ${displayTime(content.work.at)}`,icon:L.divIcon({className:'map-crew-symbol',html:utilitySymbol('Crew'),iconSize:[24,24],iconAnchor:[-12,30]})}).addTo(liveMap).on('click',()=>selectEquipment(content.work.assetId));
    const activeId=state.mapSelectedAsset||content.defaultAssetId;
    for(const node of content.nodes.filter(n=>n.showLabel&&n.point)){
      const size=full?32:26;
      const marker=L.marker(node.point,{title:`${node.label} · ${node.detail}`,keyboard:full,zIndexOffset:node.priority===0?500:0,icon:L.divIcon({className:`map-device-symbol is-${node.state}${node.id===activeId?' is-selected':''}${node.priority>1&&!node.suspected&&!node.investigating&&node.id!==content.defaultAssetId?' is-secondary':''}`,html:`<span class="device-symbol-surface" data-device-id="${escapeHtml(node.id)}">${utilitySymbol(node.type)}</span>`,iconSize:[size,size],iconAnchor:[size/2,size/2]})}).addTo(liveMap).bindTooltip(`${escapeHtml(node.label)} · ${escapeHtml(node.detail)}`).on('click',()=>{if(node.type==='Access location')marker.openTooltip();else selectEquipment(node.id);});
      marker.getElement()?.setAttribute('aria-label',`${node.label} · ${node.detail}`);
      deviceMarkers.set(node.id,marker);
    }
    // Attached insulators share the pole's map symbol rather than overlapping it.
    for(const node of content.nodes.filter(n=>!n.showLabel)){const parent=node.upstream.map(id=>deviceMarkers.get(id)).find(Boolean);if(parent)deviceMarkers.set(node.id,parent);}
    const updateDeviceSelection=()=>{
      const selectedId=state.mapSelectedAsset||content.defaultAssetId;
      const active=deviceMarkers.get(selectedId);
      element.dataset.selectedAsset=selectedId||'';
      for(const {edge,line} of edgeLayers){const chosen=edge.from===selectedId||edge.to===selectedId;line.setStyle({weight:chosen?5:edge.state==='affected'?4:2.5,opacity:edge.state==='restored'?(chosen ? .7 : .35):chosen?1:.65});}
      for(const marker of new Set(deviceMarkers.values())){marker.getElement()?.classList.toggle('is-selected',marker===active);marker.setZIndexOffset(marker===active?1000:0);}
    };
    updateDeviceSelection();
    if(full){
      const labelMap=liveMap;
      const observePanel=()=>{
        networkPanelObserver?.disconnect();const panel=document.querySelector('.map-network-panel');
        if(panel){panel.querySelector('.network-connections')?.addEventListener('toggle',event=>{state.mapNetworkExpanded=event.target.open;panel.classList.toggle('is-expanded',event.target.open);
          if(event.target.open)requestAnimationFrame(()=>{
            if(liveMap!==labelMap||!panel.isConnected)return;
            const selectedNode=content.nodes.find(n=>n.id===(state.mapSelectedAsset||content.defaultAssetId));
            const points=[selectedNode?.point].filter(Boolean);
            const mapRect=element.getBoundingClientRect(),bounds=panel.getBoundingClientRect(),top=bounds.top-mapRect.top;
            const covered=points.map(point=>liveMap.latLngToContainerPoint(point)).filter(point=>point.x>=bounds.left-mapRect.left-20&&point.x<=bounds.right-mapRect.left+20&&point.y>=top-20&&point.y<=bounds.bottom-mapRect.top);
            if(covered.length)liveMap.panBy([0,Math.max(...covered.map(point=>point.y))-top+42],{animate:false});
          });});panel.addEventListener('toggle',event=>{if(event.target.matches('[data-network-branch]'))(state.mapNetworkBranches||={})[event.target.dataset.networkBranch]=event.target.open;},true);networkPanelObserver=new ResizeObserver(()=>{setLayoutValues(element.closest('.asset-map-shell'),{'--network-panel-height':`${panel.offsetHeight}px`});});networkPanelObserver.observe(panel);}
      };
      refreshSelection=({focusMember=false,focusAsset=false}={})=>{
        if(liveMap!==labelMap||!element.clientWidth||!element.clientHeight)return false;
        const panel=document.querySelector('.map-network-panel');if(!panel)return false;
        const focusedAsset=document.activeElement?.dataset.networkAsset;
        const connections=panel.querySelector('.network-connections');if(connections)state.mapNetworkExpanded=connections.open;
        const expandedGroups=[...panel.querySelectorAll('[data-network-group][open]')].map(el=>el.dataset.networkGroup);
        for(const branch of panel.querySelectorAll('[data-network-branch]'))(state.mapNetworkBranches||={})[branch.dataset.networkBranch]=branch.open;
        panel.outerHTML=networkPanelMarkup(item);
        for(const group of document.querySelectorAll('[data-network-group]'))if(expandedGroups.includes(group.dataset.networkGroup))group.open=true;
        observePanel();drawMember();
        if(focusMember){const member=membersFor(item).find(m=>m.id===state.memberSelection);if(member?.coordinates)liveMap.setView(member.coordinates,17,{animate:false});}
        if(focusAsset){
          const node=content.nodes.find(n=>n.id===state.mapSelectedAsset),p=node?.point&&liveMap.latLngToContainerPoint(node.point),size=liveMap.getSize();
          const mapRect=element.getBoundingClientRect(),panelRect=document.querySelector('.map-network-panel')?.getBoundingClientRect();
          const covered=p&&panelRect&&p.x>=panelRect.left-mapRect.left-16&&p.x<=panelRect.right-mapRect.left+16&&p.y>=panelRect.top-mapRect.top-16;
          const visible=p&&!covered&&p.x>=20&&p.x<=size.x-20&&p.y>=64&&p.y<=size.y-20;
          const points=mapFocusPoints(content,state.mapSelectedAsset);
          if(node?.point&&!visible&&points.length)liveMap.fitBounds(L.latLngBounds(points),{paddingTopLeft:[28,76],paddingBottomRight:[28,(document.querySelector('.map-network-panel')?.offsetHeight||0)+38],maxZoom:17,animate:false});
        }
        updateDeviceSelection();
        const row=document.querySelector('.network-node-row[aria-pressed="true"]'),body=document.querySelector('.network-panel-body');
        if(focusedAsset)row?.focus({preventScroll:true});
        if(row&&body){const r=row.getBoundingClientRect(),b=body.getBoundingClientRect(),group=row.parentElement.querySelector(':scope > ul > .network-member-branch > details > summary'),bottom=group?.getBoundingClientRect().bottom||r.bottom;if(r.top<b.top)body.scrollTop+=r.top-b.top-16;else if(bottom>b.bottom)body.scrollTop+=Math.min(bottom-b.bottom+8,r.top-b.top);}
        return true;
      };
      observePanel();
    }
    drawMember();
    liveMapOverlays = null;
    setAssetMapInteraction(!element.closest('.summary-location-map'));
    requestAnimationFrame(() => { liveMap?.invalidateSize(); fitAssetMap(); });
    return;
  }
  const outageOnly = state.page === 'outage-map' || (state.page === 'outage-chat' && !state.chatContextExpanded && state.chatContextTab === 'map');
  liveMap = L.map(element, { zoomControl: false, scrollWheelZoom: false }).setView(outageOnly ? locationFor(selected()) : mapCamera?.center || mapCenter, outageOnly ? 13 : mapCamera?.zoom || 12);
  L.control.zoom({ position: 'bottomright' }).addTo(liveMap);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(liveMap);
  const outageLayer = L.layerGroup().addTo(liveMap);
  const truckLayer = L.layerGroup().addTo(liveMap);
  const feederLayer = L.layerGroup().addTo(liveMap);
  const weatherLayer = L.layerGroup().addTo(liveMap);
  const items = (outageOnly ? [selected()] : dayIncidents().slice(0, 24)).filter((item) => item.caseType !== 'service');
  const outageMarkers = items.map((item, index) => {
    const marker = L.circleMarker(locationFor(item), { radius: item.id === state.selected && outageOnly ? 10 : 8, color: '#fff', weight: 3, fillColor: '#1c1917', fillOpacity: 1 }).addTo(outageLayer);
    marker.bindPopup(`<strong>${escapeHtml(item.title)}</strong><br>${(item.metersStillOut ?? item.meters).toLocaleString()} members out${state.page === 'outage-chat' ? '' : `<br><button type="button" data-incident="${item.id}" class="map-popup-open">See outage details →</button>`}`);
    return { marker, index };
  });
  const truckMarkers = demoTruckRoutes.map((route) => L.marker(route.start, { icon: L.divIcon({ className: 'map-truck-icon', html: '<span aria-hidden="true">▰</span>', iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(truckLayer).bindPopup(`${route.name} · illustrative position`));
  const feederLines = demoFeeders.map((feeder, index) => L.polyline(feeder.path, { color: feederRisk(index) === 'High' ? '#292524' : '#71717a', weight: feederRisk(index) === 'High' ? 4 : 3, opacity: .7, dashArray: '7 7', interactive: false }).addTo(feederLayer));
  const weatherPosition = () => [35.982, -78.584 + (state.stormStep / Math.max(1, weatherMoments().length - 1)) * .144];
  const outer = L.circle(weatherPosition(), { radius: 4500, stroke: false, fillColor: '#71717a', fillOpacity: .13, interactive: false }).addTo(weatherLayer);
  const inner = L.circle(weatherPosition(), { radius: 2500, stroke: false, fillColor: '#57534e', fillOpacity: .18, interactive: false }).addTo(weatherLayer);
  liveMapOverlays = { outages: outageLayer, trucks: truckLayer, feeders: feederLayer, weather: weatherLayer, outer, inner, feederLines, weatherPosition, outageMarkers, truckMarkers };
  updateMapTime();
  requestAnimationFrame(() => liveMap?.invalidateSize());
}
function updateMapTime() {
  if (!liveMapOverlays) return;
  const position = liveMapOverlays.weatherPosition();
  liveMapOverlays.outer.setLatLng(position);
  liveMapOverlays.inner.setLatLng(position);
  const progress = state.stormStep / Math.max(1, weatherMoments().length - 1);
  liveMapOverlays.truckMarkers.forEach((marker, index) => {
    const route = demoTruckRoutes[index];
    const travel = Math.max(0, Math.min(1, (progress - index * .12) / .65));
    marker.setLatLng([route.start[0] + (route.end[0] - route.start[0]) * travel, route.start[1] + (route.end[1] - route.start[1]) * travel]);
  });
  liveMapOverlays.outageMarkers.forEach(({ marker, index }) => marker.setStyle({ opacity: progress >= index / Math.max(1, liveMapOverlays.outageMarkers.length) ? 1 : .45, fillOpacity: progress >= index / Math.max(1, liveMapOverlays.outageMarkers.length) ? 1 : .2 }));
  liveMapOverlays.feederLines.forEach((line, index) => line.setStyle({ color: feederRisk(index) === 'High' ? '#292524' : '#71717a', weight: feederRisk(index) === 'High' ? 4 : 3 }));
  document.querySelectorAll('[data-feeder-risk]').forEach((label) => { label.textContent = feederRisk(Number(label.dataset.feederRisk)); });
  const label = document.querySelector('#map-time-value');
  if (label) label.textContent = weatherMomentLabel(weatherMoment());
  const slider = document.querySelector('#storm-progress');
  if (slider) { slider.value = String(state.stormStep); slider.setAttribute('aria-valuetext', weatherMomentLabel(weatherMoment())); }
}
function assetRecord(item) {
  if (item.canonicalSummary) return {heading:item.title,summary:item.canonicalSummary};
  const base = incidents.find((incident) => item.id === incident.id || item.title.includes(incident.title));
  if (base?.id === 'tree' && !item.demo) return {
    heading: 'Broken insulator',
    summary: 'The original report described a tree leaning on the line. The crew later confirmed that the insulator needs replacement; the part is on Truck 357.\n\nPole 1840-31-0008 is the equipment reference from the field report. The map marks an approximate search area, not a verified work position. The record does not identify the serving transformer, the direction of the connected line spans, or the side of the road that provides safe access. Check those relationships in GIS and confirm the pole and access point on site.\n\nThe damaged insulator has not yet been recorded as replaced. After the part arrives, the crew needs to verify the repair and complete restoration checks before the asset can be treated as back in service.',
  };
  if (base?.id === 'unknown' && !item.demo) return {
    heading: 'Fault location under investigation',
    summary: 'Substation data points to two laterals. Meter reports favor the north, but the south remains possible. Crew 3 is checking the equipment and safe access; neither section is confirmed.',
  };
  const headings = {
    wire: 'Wire across driveway',
    unknown: 'Failed equipment under investigation',
    pole: 'Reported broken distribution pole',
    lightning: 'Reported lightning damage to line equipment',
    conductor: 'Damaged conductor under repair',
    squirrel: 'Line equipment under inspection',
    insulator: 'Insulator repair complete; checks underway',
  };
  const summaries = {
    wire: 'A wire is reported across a driveway, but the damaged asset and its ownership have not been confirmed. The crew is traveling to make the area safe. Use the map as a starting area, then confirm the equipment and safe access on site.',
    unknown: 'The failed asset has not been identified. The crew is searching for the fault; the map is only a starting area, not a fault pin. The next useful finding is the actual equipment and access point, which may differ from the reported address.',
    pole: 'A distribution pole is reported broken, but its ID and the full damage are not confirmed. The crew is traveling to inspect it. Confirm the pole, access route, and repair scope on site before treating the map pin as the work location.',
    lightning: 'Lightning damage is reported on line equipment, but no failed device has been confirmed. The crew is assigned and has not started traveling. The map is a starting area for investigation, not a located fault.',
    conductor: 'A conductor is damaged and the crew is splicing the line. The specific asset ID is not linked to this record. After the repair, the crew still needs to complete restoration checks before service is confirmed.',
    squirrel: 'Squirrel contact is reported at line equipment, but the damaged device has not been confirmed. The crew is traveling to inspect it. Confirm the asset and repair needed on site.',
    insulator: 'An insulator repair has been reported complete, but its asset ID is not linked to this record. The crew is checking the line now; service restoration still needs confirmation.',
  };
  const summary = summaries[base?.id] || `The affected asset has not been identified. The outage record says ${statusFor(item).toLowerCase()}. Use the map as a starting area and confirm the asset and access route in the field.`;
  return {
    heading: headings[base?.id] || 'Asset under investigation',
    summary: `${summary}\n\nThis record does not identify the nearby transformer, connected line spans, or exact work access point. The map pin is an approximate search area. Check the equipment relationship in GIS and confirm the location with the field crew before treating it as a verified fault point.`,
  };
}
function assetListenButton() {
  return `<button type="button" class="asset-listen" data-action="asset-speak" ${'speechSynthesis' in window ? '' : 'disabled title="Read aloud unavailable in this browser"'} aria-label="Listen to the full asset briefing"><span aria-hidden="true">▶</span> Listen to briefing</button>`;
}
function mapExpandIcon(expanded = false) {
  return expanded
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3H3v6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg>';
}
function mapExpandControl(expanded = false) { return `${mapExpandIcon(expanded)}<span>${expanded ? 'Close map' : 'Expand map'}</span>`; }
function positionMaximizedAssetMap() {
  const shell = document.querySelector('.asset-map-shell.is-maximized');
  if (!shell) return;
  const main = shell.closest('.main-content');
  const header = main?.querySelector('.page-header');
  const headerBounds = header?.getBoundingClientRect();
  const top = headerBounds?.height ? headerBounds.bottom : document.querySelector('.mobile-appbar')?.getBoundingClientRect().bottom || 0;
  setLayoutValues(shell,{'--asset-map-top':`${Math.round(top)}px`});
  setLayoutValues(shell,{'--asset-map-left':`${Math.round(main?.getBoundingClientRect().left||0)}px`});
}
function assetLocation(item) {
  if (item.location) return item.location;
  const base = incidents.find((incident) => item.id === incident.id || item.title.includes(incident.title));
  return base?.id === 'tree' && !item.demo ? 'Near Rogers Road · Heritage / Wake Forest · Pole 1840-31-0008' : `${item.location || 'Approximate outage area'} · exact work location unconfirmed`;
}
function assetDirections(item) {
  const content=crewMapContent(item),access=content.nodes.find(n=>n.type==='Access location'),destination=access?.point||content.work?.point||locationFor(item);
  const destinationLabel=access?`recorded access point: ${access.label}`:content.work?`reported work area: ${content.work.detail}`:'approximate outage location';
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination.join(','))}&travelmode=driving`;
  return `<a class="asset-directions" href="${directions}" target="_blank" rel="noopener noreferrer" aria-label="Directions to ${escapeHtml(destinationLabel)}">Directions ↗</a>`;
}
function fieldLocationActions(item, className,{listen=true,directions=true}={}) {
  return `<div class="${className} ${state.role==='field'?'':'mobile-location-actions'}">${listen?assetListenButton():''}${directions?assetDirections(item):''}</div>`;
}
function memberLocationDetails(item) {
 const member=membersFor(item).find(m=>m.id===state.memberSelection);
 if(member){
  const connected=equipmentFor(item).filter(a=>member.equipmentIds?.includes(a.id));
  return `<aside class="asset-detail-card member-location-detail" aria-label="Member service location"><button type="button" class="map-inspector-back" data-action="asset-detail-close">← Back to network</button><div><strong>${escapeHtml(member.name)}</strong></div><p>${escapeHtml(member.location)}</p><p>${escapeHtml(member.serviceStatus)}</p><small>Member service location · separate from fault and crew work locations</small>${connected.length?`<p>Connected equipment</p><div class="event-equipment">${connected.map(a=>`<button type="button" data-equipment-event="${escapeHtml(a.id)}">${escapeHtml(a.name)} ↗</button>`).join('')}</div>`:''}</aside>`;
 }
 return '';
}

function networkPanelMarkup(item){return networkPanel(item,crewMapContent(item),{selectedId:state.mapSelectedAsset,expanded:state.mapNetworkExpanded===true,inspected:state.mapAssetInspected===true,branchState:state.mapNetworkBranches||{},detailsHtml:memberLocationDetails(item)});}
function assetContent(item = selected(), compact = false) {
  const search = faultSearchExample[item.id];
  if(!compact){const content=crewMapContent(item);if(!content.nodes.some(node=>node.id===state.mapSelectedAsset&&node.type!=='Access location'))state.mapSelectedAsset=content.defaultAssetId;}
  const choices = search?.candidates.map((candidate) => `<button type="button" class="fault-candidate ${state.focusedFaultCandidate === candidate.id ? 'selected' : ''}" data-fault-candidate="${candidate.id}" aria-pressed="${state.focusedFaultCandidate === candidate.id}"><span class="fault-candidate-letter">${candidate.id}</span><span class="fault-candidate-content"><strong>${escapeHtml(candidate.name)}${candidate.id === (item.primaryCandidate || 'A') ? ' · Primary area' : item.primaryCandidate ? ' · Initial candidate' : ''}</strong><small>${escapeHtml(item.primaryCandidate === 'B' ? candidate.id === 'B' ? 'Field observation now favors the southern lateral. Equipment failure remains unconfirmed.' : item.restoredCount ? `${item.restoredCount} northern services restored; retained as an initial candidate. No confirmed equipment failure.` : 'Initially supported by AMI clustering; no longer the primary investigation area.' : candidate.evidence + ' ' + candidate.gap)}</small></span></button>`).join('') || '';
  return `<section class="asset-view ${search ? 'fault-search-view' : ''} ${compact ? 'summary-location-map' : 'full-outage-map'}" aria-label="Outage location">${!compact?mobilePinnedProgress(item,{map:true}):''}<div class="asset-map-shell ${search ? 'fault-map-shell' : ''}"><div class="asset-map" id="asset-location-map" ${compact ? 'inert' : ''} role="application" aria-label="${search ? 'Map showing two possible lateral sections, transformers T-14 and T-19, and Crew 3' : `Approximate outage location for ${escapeHtml(item.title)}`}"></div>${compact ? `<button type="button" class="map-preview-open" data-action="location-toggle" aria-label="Expand map for ${escapeHtml(search ? search.feeder : assetLocation(item))}" aria-expanded="false" aria-controls="asset-location-map"></button>` : ''}${!compact ? fieldLocationActions(item, 'full-map-briefing') : ''}${!compact?networkPanelMarkup(item):''}<div class="asset-map-actions"><button type="button" class="map-maximize" data-action="${compact ? 'map-maximize' : 'map-close'}" aria-label="${compact ? 'Expand map' : 'Close map'}" title="${compact ? 'Expand map' : 'Close map'}" aria-expanded="${!compact}">${mapExpandControl(!compact)}</button></div>${search ? `<div class="fault-map-options"><div class="fault-candidate-list" role="group" aria-label="Inspect possible fault sections on expanded map">${choices}</div></div>` : ''}</div>${compact ? `<div class="summary-location-footer"><p class="map-preview-caption">${escapeHtml(search ? search.feeder : assetLocation(item))}</p>${fieldLocationActions(item,'summary-location-actions',{listen:false})}</div>` : ''}</section>`;
}
function outageMap() {
  return `<main class="main-content detail-main outage-map-main">${header(true, true)}<div class="detail-content">${assetContent()}</div></main>`;
}


return {
  updateSelection:options=>refreshSelection?.(options)||false,
  storm, assetContent, outageMap, fieldLocationActions, assetRecord, initializeMap,
  stopWeatherPlayback, focusFaultCandidate, fitAssetMap, setAssetMapInteraction,
  positionMaximizedAssetMap, updateMapTime, weatherMoments,
  get map() { return liveMap; },
  get overlays() { return liveMapOverlays; },
  get playback() { return weatherPlayback; },
  set playback(value) { weatherPlayback = value; },
  prepareRender(){mapRequest++;stopWeatherPlayback();networkPanelObserver?.disconnect();},
  dispose:disposeMap,
};
}
