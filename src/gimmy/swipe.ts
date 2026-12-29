// V15 swipe: start on empty stage, collect distinct eligible targets.
export function initSwipe<T extends {el:HTMLElement;type:string}>(stage:HTMLElement,hooks:{playing:()=>boolean;reduced:()=>boolean;targets:()=>T[];hit:(t:T)=>boolean;done:(count:number)=>void}){
 let id:number|null=null,last={x:0,y:0},count=0;
 const seen=new Set<T>();
 stage.style.touchAction="none";
 stage.addEventListener("pointerdown",e=>{
   if(id!==null||!e.isPrimary||e.button!==0||!hooks.playing()||!(e.target instanceof Element)||e.target.closest("button,#character-anchor,dialog"))return;
   id=e.pointerId;last={x:e.clientX,y:e.clientY};count=0;seen.clear();
 });
 addEventListener("pointermove",e=>{
   if(e.pointerId!==id)return;
   if(!hooks.playing()){id=null;seen.clear();return;}
   const x=e.clientX,y=e.clientY,len=Math.hypot(x-last.x,y-last.y);
   if(len<6)return;
   if(!hooks.reduced()){
     const trail=document.createElement("i");
     trail.style.cssText=`position:fixed;left:${last.x}px;top:${last.y-4}px;width:${len}px;height:8px;border-radius:8px;background:linear-gradient(90deg,#9ff07000,#eaffb0);transform-origin:0 50%;transform:rotate(${Math.atan2(y-last.y,x-last.x)}rad);pointer-events:none;z-index:55`;
     document.body.appendChild(trail);
     const animation=trail.animate([{opacity:1},{opacity:0}],{duration:220});
     animation.onfinish=()=>trail.remove();
     animation.oncancel=()=>trail.remove();
   }
   const steps=Math.ceil(len/12);
   for(const t of hooks.targets()){
     if(seen.has(t)||!hooks.playing())continue;
     const r=t.el.getBoundingClientRect();
     for(let i=0;i<=steps;i++){
       const px=last.x+(x-last.x)*i/steps,py=last.y+(y-last.y)*i/steps;
       if(px>=r.left&&px<=r.right&&py>=r.top&&py<=r.bottom){seen.add(t);if(hooks.hit(t))count++;break;}
     }
   }
   last={x,y};
 });
 addEventListener("pointerup",e=>{if(e.pointerId!==id)return;id=null;seen.clear();if(hooks.playing())hooks.done(count);});
 addEventListener("pointercancel",e=>{if(e.pointerId===id){id=null;seen.clear();}});
 addEventListener("blur",()=>{id=null;seen.clear();});
}
