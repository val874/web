// Only measured geometry/animation values belong here. Static styles stay in CSS.
// Writes target an external stylesheet's CSS rules, never element style attributes.
const allowed=new Set(['height','overflow-y','left','top','--context-width','--composer-height','--member-composer-height','--network-panel-height','--asset-map-top','--asset-map-left','--mobile-date-header-height','--elapsed','--reveal-delay']);
const records=new WeakMap(),active=new Map(),sheets=new WeakMap();let sequence=0;
function layoutSheet(document){
 if(sheets.has(document))return sheets.get(document);
 const find=sheet=>{
  if(sheet.href&&/\/runtime-layout\.css(?:\?|$)/.test(sheet.href))return sheet;
  try{for(const rule of sheet.cssRules||[]){if(rule.styleSheet){const found=find(rule.styleSheet);if(found)return found;}}}catch{/* Third-party stylesheets are not readable. */}
 };
 for(const sheet of document.styleSheets){const found=find(sheet);if(found){sheets.set(document,found);return found;}}
}
export function layoutValues(element){return records.get(element)?.values||{};}
export function setLayoutValues(element,values){
 if(!element)return;
 let record=records.get(element);
 if(!record){record={values:{},key:`layout-${++sequence}`,rule:null};records.set(element,record);}
 for(const [property,value] of Object.entries(values)){
  const text=String(value);
  if(!allowed.has(property)||!(/^-?\d+(?:\.\d+)?(?:px|%|ms)$/.test(text)||['auto','hidden'].includes(text)))throw Error(`Invalid layout value: ${property}`);
  record.values[property]=text;
 }
 const document=element.ownerDocument;
 const sheet=document&&layoutSheet(document);
 if(!sheet)return;
 if(!record.rule){
  element.dataset.layoutKey=record.key;
  const index=sheet.insertRule(`#app [data-layout-key="${record.key}"] {}`,sheet.cssRules.length);
  record.rule=sheet.cssRules[index];active.set(record.key,{element,record,sheet});
 }
 for(const [property,value] of Object.entries(record.values))record.rule.style.setProperty(property,value);
}
export function releaseLayoutRules(document){
 for(const [key,{element,record,sheet}] of active){
  if(element.ownerDocument!==document||element.isConnected)continue;
  const index=[...sheet.cssRules].indexOf(record.rule);if(index!==-1)sheet.deleteRule(index);
  record.rule=null;active.delete(key);
 }
}
