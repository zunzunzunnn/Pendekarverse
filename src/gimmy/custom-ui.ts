// Source art: the owner's Drive Chest and Icon folders, copied byte-for-byte.
const root=import.meta.env.BASE_URL+"gimmy/custom-ui/";
const revisedMenuIcons=new Set(["daily-gift","shop","mission","achievement","night-adventure","inventory","settings","bed-upgrade","collection","bugs","info"]);
export const uiSrc=(name:string)=>root+name+".png"+(revisedMenuIcons.has(name)?"?v=178":"");
export const uiIcon=(name:string)=>`<img class="custom-icon" src="${uiSrc(name)}" alt="" aria-hidden="true" draggable="false"/>`;
export type Currency="coin"|"gem"|"hammer";
const symbols:Record<string,Currency>={"🪙":"coin","💎":"gem","🔨":"hammer"};
// Convert currency text in existing panels without touching inputs, event handlers or other icons.
export function paintCurrency(root:HTMLElement){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes:Text[]=[];
 while(walker.nextNode()){const n=walker.currentNode as Text;if(/[🪙💎🔨]/u.test(n.data))nodes.push(n);}
 for(const n of nodes){
  const frag=document.createDocumentFragment();
  for(const part of n.data.split(/(🪙|💎|🔨)/u)){const key=symbols[part];if(key){const img=new Image();img.className="custom-icon inline-currency";img.src=uiSrc(key);img.alt=key;img.draggable=false;frag.append(img);}else if(part)frag.append(document.createTextNode(part));}
  n.replaceWith(frag);
 }
}
let lastPointer:{x:number;y:number;at:number}|undefined;
if(typeof document!=="undefined")document.addEventListener("pointerdown",e=>{lastPointer={x:e.clientX,y:e.clientY,at:performance.now()};},{capture:true,passive:true});
export function rewardParticleCount(amount:number){return amount<=0?0:Math.min(9,Math.max(1,Math.ceil(Math.log2(amount+1)*1.6)));}
export function flyReward(key:Currency,amount:number,reduced=false,source?:HTMLElement){
 if(amount<=0||reduced||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const modal=document.querySelector<HTMLDialogElement>("#dialog[open]");
 const local=modal?.querySelector<HTMLElement>(`[data-wallet-target="${key}"][data-dialog-wallet]`);
 const header=document.querySelector<HTMLElement>(`#coin-wallet [data-wallet-target="${key}"]`);
 const target=local&&local.getBoundingClientRect().top>=0&&local.getBoundingClientRect().bottom<=innerHeight?local:header;
 if(!target)return;
 const dest=target.getBoundingClientRect();if(!dest.width||!dest.height)return;
 const r=source?.getBoundingClientRect()??modal?.getBoundingClientRect();
 const recent=lastPointer&&performance.now()-lastPointer.at<950?lastPointer:undefined;
 const x=source&&r?r.x+r.width/2:recent?.x??(r?r.x+r.width*.5:innerWidth*.72);
 const y=source&&r?r.y+r.height*.55:recent?.y??(r?r.y+r.height*.6:innerHeight*.6);
 const count=Math.min(rewardParticleCount(amount),Math.max(0,36-document.querySelectorAll(".reward-fly").length));if(!count)return;
 const layer=document.createElement("div");layer.className="currency-fx";layer.setAttribute("aria-hidden","true");
 (modal??document.body).append(layer);
 // A manual popover keeps effects above the native dialog/backdrop. No input is intercepted.
 if(modal&&typeof layer.showPopover==="function"){try{layer.setAttribute("popover","manual");layer.showPopover();}catch{layer.removeAttribute("popover");}}
 let remaining=count;
 for(let i=0;i<count;i++){
  const icon=new Image();icon.src=uiSrc(key);icon.alt="";icon.className="reward-fly";
  const size=key==="hammer"?34:30;icon.style.width=size+"px";icon.style.height=size+"px";icon.style.left=x-size/2+"px";icon.style.top=y-size/2+"px";layer.append(icon);
  const a=(i/count)*Math.PI*2,spread=count===1?14:44+(i%3)*13,dx=Math.cos(a)*spread,dy=Math.sin(a)*spread-20;
  const tx=dest.x+dest.width*.23-x,ty=dest.y+dest.height*.5-y;
  const anim=icon.animate([{transform:"translate(0,0) scale(.55)",opacity:0},{transform:`translate(${dx}px,${dy}px) scale(1.12)`,opacity:1,offset:.24},{transform:`translate(${dx*.35+tx*.56}px,${dy-32+ty*.56}px) scale(.95)`,opacity:1,offset:.66},{transform:`translate(${tx}px,${ty}px) scale(.32)`,opacity:.08}],{duration:700+i*28,delay:i*32,easing:"cubic-bezier(.2,.6,.25,1)",fill:"both"});
  void anim.finished.catch(()=>{}).then(()=>{icon.remove();if(--remaining===0){layer.remove();if(target.isConnected)target.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:230});}});
 }
 window.setTimeout(()=>layer.remove(),1800);
}
