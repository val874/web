// Small DOM lifecycle helpers shared by full page renders and retained maps.
export function mapRenderKey({elementId,preview,item,content,day,rangeStart,incidents,layers}) {
 return JSON.stringify(elementId==='asset-location-map'?['asset',preview,item.id,item.asOf,content]:['territory',day,rangeStart,incidents,layers]);
}
export function captureInputFocus(document){
 const input=document.activeElement;
 if(!input?.id||!input.matches('input,textarea,select'))return null;
 return {id:input.id,start:input.selectionStart,end:input.selectionEnd};
}
export function restoreInputFocus(document,focus){
 if(!focus)return;const input=document.getElementById(focus.id);
 if(!input?.matches('input,textarea,select'))return;
 input.focus({preventScroll:true});
 if(typeof focus.start==='number'&&typeof input.setSelectionRange==='function')try{input.setSelectionRange(focus.start,focus.end);}catch{/* Non-text input. */}
}
export const scrollPosition=element=>element?{top:element.scrollTop,atBottom:element.scrollHeight-element.clientHeight-element.scrollTop<80}:null;
export function restoreScroll(element,position){if(element&&position)element.scrollTop=position.atBottom?element.scrollHeight:position.top;}
