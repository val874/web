// Scroll affordance for the Updates viewport; disposed whenever the app re-renders.
export function connectUpdatesScroll(scroller,button){
 if(!scroller||!button)return ()=>{};
 let frame=0;
 const update=()=>{frame=0;button.hidden=scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<80;};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const bottom=()=>scroller.scrollTo({top:scroller.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 scroller.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 button.addEventListener('click',bottom);
 const observer=new ResizeObserver(schedule);
 observer.observe(scroller);const updates=scroller.querySelector('.timeline-updates');if(updates)observer.observe(updates);
 const composer=button.closest('.composer');if(composer)observer.observe(composer);
 update();
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();scroller.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);button.removeEventListener('click',bottom);};
}
