// V16: cumulative round scores unlock worlds and one-time rewards.
import type { WorldId } from "./collections";
export type Gift = "coin" | "gem" | "chest";
type Node = { at: number; map?: WorldId; name?: string; gift?: Gift; amount?: number };
export const ROAD: Node[] = [
  { at: 0, map: "forest", name: "Hutan Mimpi" },
  { at: 1000, gift: "coin", amount: 100 }, { at: 3000, gift: "chest" },
  { at: 5000, map: "village", name: "Desa Senja" },
  { at: 7500, gift: "gem", amount: 5 }, { at: 11000, gift: "chest" },
  { at: 15000, map: "rainforest", name: "Rimba Hujan" },
  { at: 19000, gift: "coin", amount: 300 }, { at: 24000, gift: "chest" },
  { at: 30000, map: "canopy", name: "Puncak Kanopi" },
  { at: 36000, gift: "gem", amount: 15 }, { at: 43000, gift: "chest" },
  { at: 50000, map: "dream", name: "Alam Mimpi" },
];
const KEY="gimiy-road";
let s={points:0,claimed:[] as number[],map:"forest" as WorldId};
function load(){
 try{
  const v=JSON.parse(localStorage.getItem(KEY)??"null");
  if(v&&typeof v==="object"){
   const points=Number.isFinite(v.points)?Math.max(0,Math.floor(v.points)):0;
   const claimed=Array.isArray(v.claimed)?v.claimed.filter((i:unknown)=>typeof i==="number"&&Number.isInteger(i)&&!!ROAD[i]?.gift):[];
   const map=ROAD.some(n=>n.map===v.map&&n.at<=points)?v.map as WorldId:"forest";
   s={points,claimed,map};
  }
 }catch{}
 return s;
}
function store(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
export function addPoints(n:number){if(Number.isFinite(n)){load().points+=Math.max(0,Math.round(n));store();}}
export function currentRoadMap():WorldId{return load().map;}
export function roadHtml(base:string){
 load();
 const next=ROAD.find(n=>n.at>s.points);
 return `<p><strong>${s.points.toLocaleString("id-ID")} poin</strong>${next?` · ${(next.at-s.points).toLocaleString("id-ID")} lagi ke titik berikutnya`:" · semua terbuka!"}</p><div class="road">${ROAD.map((n,i)=>{
  const open=s.points>=n.at,taken=s.claimed.includes(i);
  if(n.map)return `<button class="road-map ${s.map===n.map?"picked":""}" data-map="${n.map}" ${open?"":"disabled"} style="background-image:url('${base}gimmy/maps/${n.map}.webp')"><b>${open?"":"🔒 "}${n.name}</b><small>${s.map===n.map?"Dipakai":open?"Pakai":n.at+" poin"}</small></button>`;
  return `<button class="road-gift" data-gift="${i}" ${open&&!taken?"":"disabled"}><span>${n.gift==="chest"?"🎁":n.gift==="gem"?"💎":"🪙"}</span><b>${n.amount??"Chest"}</b><small>${taken?"✓":open?"Ambil":n.at}</small></button>`;
 }).join("")}</div>`;
}
export function bindRoad(root:HTMLElement,select:(id:WorldId)=>void,give:(gift:Gift,amount:number)=>void){
 root.querySelectorAll<HTMLButtonElement>("[data-map]").forEach(b=>b.onclick=()=>{
  const n=ROAD.find(n=>n.map===b.dataset.map);
  if(!n?.map||load().points<n.at)return;
  s.map=n.map;store();select(n.map);
 });
 root.querySelectorAll<HTMLButtonElement>("[data-gift]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.gift),n=ROAD[i];
  if(!n?.gift||load().claimed.includes(i)||s.points<n.at)return;
  s.claimed.push(i);store();give(n.gift,n.amount??0);
 });
 root.querySelector(".road")?.children[Math.max(0,ROAD.filter(n=>n.at<=s.points).length-1)]?.scrollIntoView({inline:"center",block:"nearest"});
}
