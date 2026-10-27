// Load the existing pinned provider only when a map is requested, once per page.
export function createMapLibraryLoader({document,window}){
 let pending=null,ready=false;
 const load=()=>{
  if(ready)return Promise.resolve(window.L);
  if(pending)return pending;
  const resources=[];
  const asset=(tag,attributes)=>new Promise((resolve,reject)=>{
   const element=document.createElement(tag);Object.assign(element,attributes);
   element.onload=()=>resolve();element.onerror=()=>reject(Error('Map library could not load'));
   resources.push(element);
   const theme=tag==='link'?document.querySelector?.('link[href*="theme.css"]'):null;
   if(theme)document.head.insertBefore(element,theme);else document.head.append(element);
  });
  pending=Promise.all([
   asset('link',{rel:'stylesheet',href:'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'}),
   window.L?Promise.resolve():asset('script',{src:'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',async:true}),
  ]).then(()=>{if(!window.L)throw Error('Map library unavailable');ready=true;return window.L;}).catch(error=>{pending=null;resources.forEach(element=>element.remove());throw error;});
  return pending;
 };
 return {load,get ready(){return ready;}};
}
