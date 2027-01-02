// V17: vertical road, cumulative points, nine gifts per world.
import type { WorldId } from "./collections";
export type Gift = "coin" | "gem" | "chest" | "bug";
type Node = { at: number; map?: WorldId; name?: string; gift?: Gift; amount?: number; rewardMap?:WorldId; batch?:number };
const MAPS: [WorldId,string][] = [["forest","Hutan Mimpi"],["village","Desa Senja"],["rainforest","Rimba Hujan"],["canopy","Puncak Kanopi"],["dream","Alam Mimpi"]];
const STEPS: Gift[] = ["coin","bug","gem","coin","chest","bug","coin","gem","chest"];
export const ROAD: Node[] = [{at:0,map:"forest",name:"Hutan Mimpi"}];
let total=0;
MAPS.slice(1).forEach(([map,name],k)=>{
 const gap=500*(k+1);
 STEPS.forEach((gift,i)=>ROAD.push({at:total+gap*(i+1),gift,rewardMap:map,batch:gift==="bug"?(i===1?0:1):undefined,amount:gift==="coin"?50*(k+2):gift==="gem"?2*(k+1):undefined}));
 total+=gap*10;
 ROAD.push({at:total,map,name});
});
const KEY="gimiy-road";
// V16 used indices into its 13-node road. Map old redeemed rewards to
// equivalent gift slots so existing players retain points, map and claims.
const legacyClaims:Record<number,number>={1:500,2:2500,4:8000,5:10000,7:21000,8:22500,10:36000,11:40000};
let s={points:0,got:[] as number[],map:"forest" as WorldId};
function store(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
function load(){
 try{
  const v=JSON.parse(localStorage.getItem(KEY)??"null");
  if(v&&typeof v==="object"){
   const points=Number.isFinite(v.points)?Math.max(0,Math.floor(v.points)):0;
   const raw:unknown[]=Array.isArray(v.got)?v.got:Array.isArray(v.claimed)?v.claimed.map((i:number)=>legacyClaims[i]):[];
   const got=[...new Set(raw.filter((n):n is number=>typeof n==="number"&&ROAD.some(x=>x.at===n&&!!x.gift)))];
   const map=ROAD.some(n=>n.map===v.map&&n.at<=points)?v.map as WorldId:"forest";
   s={points,got,map};
   if(!Array.isArray(v.got))store();
  }
 }catch{}
 return s;
}
export function addPoints(n:number){if(Number.isFinite(n)){load().points+=Math.max(0,Math.round(n));store();}}
export function currentRoadMap():WorldId{return load().map;}
export function roadClaimReady(){load();return ROAD.some(n=>n.gift&&n.at<=s.points&&!s.got.includes(n.at));}
const fmt=(n:number)=>n.toLocaleString("id-ID");
type RoadBug={name:string;art:string;owned:boolean};
export function roadHtml(base:string,bugs:(map:WorldId)=>RoadBug[]=()=>[],chestArt=base+"gimmy/custom-ui/chest-small.png"){
 load();
 const next=ROAD.find(n=>n.at>s.points);
 const nextMap=ROAD.findIndex(n=>n.map&&n.at>s.points);
 const done=nextMap<0?10:ROAD.slice(nextMap-9,nextMap+1).filter(n=>n.at<=s.points).length;
 const head=nextMap<0?"Semua map terbuka!":`${done}/10 menuju ${ROAD[nextMap]!.name}`;
 const rows=ROAD.map((n,i)=>{
  const open=s.points>=n.at,taken=s.got.includes(n.at),before=ROAD[i-1]?.at??0;
  const fill=n.at===0?100:Math.max(0,Math.min(100,(s.points-before)/(n.at-before)*100));
  const here=open&&(!ROAD[i+1]||s.points<ROAD[i+1]!.at);
  const art=n.gift==="chest"?`<img class="road-chest-art" src="${chestArt}" alt="Chest"/>`:n.gift==="gem"?`<img src="${base}gimmy/custom-ui/gem.png" alt="Gem"/>`:n.gift==="bug"?"":`<img src="${base}gimmy/custom-ui/coin.png" alt="Coin"/>`;
  const all=n.rewardMap?bugs(n.rewardMap):[];
  const active=all.filter(b=>!b.art.includes("/coming-soon/")&&!b.art.includes("/asset-update-v175/"));const preview=all.filter(b=>!active.includes(b));
  const half=(xs:RoadBug[])=>n.batch===0?xs.slice(0,Math.ceil(xs.length/2)):xs.slice(Math.ceil(xs.length/2));
  const rewards=n.gift==="bug"?[...half(active),...half(preview)]:[];
  const gallery=(items:RoadBug[])=>`<div class="road-bug-gallery">${items.map(b=>`<span class="kx-card kx-${b.owned?"common":"rare"}" title="${b.name}"><img src="${b.art}" alt="${b.name}" loading="lazy"/>${b.owned?`<b>✓</b>`:""}</span>`).join("")}</div>`;
  const item=n.map
   ?`<button class="road-map ${s.map===n.map?"picked":""}" data-map="${n.map}" ${open?"":"disabled"} style="background-image:url('${base}gimmy/maps/${n.map}.webp')"><b>${open?"":"🔒 "}${n.name}</b><small>${s.map===n.map?"Dipakai":open?"Pakai":"Map baru"}</small></button>${n.map==="forest"?gallery(bugs("forest")):""}`
   :`<button class="road-gift ${open&&!taken?"ready":""}" data-gift="${n.at}" ${open&&!taken?"":"disabled"}>${n.gift==="bug"?gallery(rewards):`<span>${art}</span>`}<b>${n.gift==="chest"?"Chest":n.gift==="bug"?`Unlock ${rewards.length} Bugs`:`+${n.amount}`}</b><small>${taken?"✓ Diambil":open?"Ambil!":"Terkunci"}</small></button>`;
  return `<li ${here?"data-here":""}><div class="road-rail"><i style="width:${fill}%"></i><em>${fmt(n.at)}</em>${here?`<strong>▶ ${fmt(s.points)}</strong>`:""}</div>${item}</li>`;
 }).join("");
 return `<div class="road-head"><b>${head}</b><small>${fmt(s.points)} poin${next?` · ${fmt(next.at-s.points)} lagi ke hadiah berikutnya`:""}</small><div class="mastery-track labeled-track ${next?"":"ready"}"><i style="width:${next?Math.max(0,Math.min(100,s.points/next.at*100)):100}%"></i><em>${fmt(s.points)} / ${next?fmt(next.at):fmt(s.points)}</em></div></div><ol class="road">${rows}</ol>`;
}
export function bindRoad(root:HTMLElement,select:(id:WorldId)=>void,give:(gift:Gift,amount:number,map:WorldId,batch:number)=>void){
 root.querySelectorAll<HTMLButtonElement>("[data-map]").forEach(b=>b.onclick=()=>{
  const n=ROAD.find(n=>n.map===b.dataset.map);
  if(!n?.map||load().points<n.at)return;
  s.map=n.map;store();select(n.map);
 });
 root.querySelectorAll<HTMLButtonElement>("[data-gift]").forEach(b=>b.onclick=()=>{
  const at=Number(b.dataset.gift),n=ROAD.find(x=>x.at===at);
  if(!n?.gift||load().got.includes(at)||s.points<at)return;
  s.got.push(at);store();give(n.gift,n.amount??0,n.rewardMap??"forest",n.batch??0);
 });
 root.querySelector("[data-here]")?.scrollIntoView({block:"nearest",inline:"center"});
}
