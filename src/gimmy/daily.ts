import { uiIcon } from "./custom-ui";
// Daily offer and deterministic rotating bug/bed deals; virtual currency only.
export type DealItem={id:string;name:string;art:string;owned?:boolean;price?:number};
export type Catalog={bugs:DealItem[];beds:DealItem[]};
type Pay="free"|"video"|"coin"|"gem";
export type Deal={kind:"coin"|"bug"|"bed";id:string;name:string;art:string;amount:number;pay:Pay;price:number};
const KEY="gimiy-daily";
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
let memory={date:"",claimed:[] as number[],tickets:0,bedId:""};
function load(){
 try{const s=JSON.parse(localStorage.getItem(KEY)??"{}");memory={...memory,...s};}catch{}
 if(memory.date!==today())memory={...memory,date:today(),claimed:[],bedId:""};
 if(!Array.isArray(memory.claimed))memory.claimed=[];
 return memory;
}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{}};
export function dailyClaimReady(){return !load().claimed.includes(0);}
export function extraTickets(){return Math.max(0,Math.floor(Number(load().tickets)||0));}
export function useExtraTicket(){const n=extraTickets();if(!n)return false;memory.tickets=n-1;store();return true;}
function deals(catalog:Catalog):Deal[]{
 const s=load();
 let seed=[...today()].reduce((a,c)=>(a*31+c.charCodeAt(0))%233280,7);
 const rand=()=>(seed=(seed*9301+49297)%233280)/233280;
 const bug=(pay:Pay,amount:number,price:number):Deal=>{
  const item=catalog.bugs[Math.floor(rand()*catalog.bugs.length)];
  return item?{kind:"bug",id:item.id,name:item.name,art:item.art,amount,pay,price}:{kind:"coin",id:"coin",name:"Coin",art:"🪙",amount:50,pay,price};
 };
 const out:Deal[]=[{kind:"coin",id:"coin",name:"Coin",art:"🪙",amount:100,pay:"free",price:0},bug("video",3,0),bug("coin",5,100),bug("coin",10,180),bug("gem",15,3)];
 if(!s.bedId){const available=catalog.beds.filter(b=>!b.owned);s.bedId=available[Math.floor(rand()*available.length)]?.id??"none";store();}
 const bed=catalog.beds.find(b=>b.id===s.bedId);
 out.push(bed?{kind:"bed",id:bed.id,name:bed.name,art:bed.art,amount:1,pay:"gem",price:bed.price??10}:bug("gem",25,5));
 return out;
}
const card=(title:string,art:string,qty:string,button:string)=>{
 const isCount=/^[×x]\d+$/.test(qty);
 return `<div class="kx-offer"><b>${title}</b><span class="deal-art">${art}${isCount?`<span class="asset-count">${qty.replace(/^×/,"x")}</span>`:""}</span>${isCount?"":`<em>${qty}</em>`}${button}</div>`;
};
const section=(title:string,tone:string,cards:string,note="")=>`<section class="kx-box kx-${tone}-box"><h3>${title}</h3>${note?`<p>${note}</p>`:""}<div class="kx-offers">${cards}</div></section>`;
export function dailyHtml(catalog:Catalog){
 const list=deals(catalog),s=load();
 const offers=[["Paket Pemula",uiIcon("chest-small"),"500 koin + 5 gem","Rp15.000"],["Paket Mimpi",uiIcon("chest-big"),"1.500 koin + 25 gem","Rp49.000"],["Paket Sultan",uiIcon("chest-legendary"),"5.000 koin + 100 gem","Rp149.000"]].map(([t,a,q,p])=>card(t!,a!,q!,`<button disabled>${p}</button>`)).join("");
 const cards=list.map((d,i)=>{
  const taken=s.claimed.includes(i),owned=d.kind==="bed"&&catalog.beds.some(b=>b.id===d.id&&b.owned);
  const art=d.kind==="coin"?uiIcon("coin"):`<img loading="lazy" decoding="async" src="${d.art}" alt="">`;
  return card(d.name,art,d.kind==="bed"?"Unlock Bed":`×${d.amount}`,`<button data-deal="${i}" ${taken||owned?"disabled":""}>${taken?"✓ Diambil":owned?"✓ Dimiliki":d.pay==="free"?"GRATIS":d.pay==="video"?"Simulasi video":d.pay==="coin"?`🪙 ${d.price}`:`💎 ${d.price}`}</button>`);
 }).join("");
 return section("Daily Offer","gold",offers,"Pembayaran rupiah belum aktif.")+section("Daily Deals","green",cards,"Serangga dan bed berganti setiap hari.");
}
export function ticketHtml(){
 const tickets=[[1,5],[5,20],[10,35]].map(([n,p])=>card("Tiket","🎟️",`×${n}`,`<button data-ticket="${n}" data-cost="${p}">💎 ${p}</button>`)).join("");
 return section("Tickets","pink",tickets,`Tiket tambahan: ${extraTickets()} 🎟️`);
}
export type Wallet={pay:(currency:"coin"|"gem",price:number)=>boolean;canGive:(deal:Deal)=>boolean;give:(deal:Deal)=>void};
export function bindDaily(root:HTMLElement,catalog:Catalog,wallet:Wallet,refresh:()=>void){
 const list=deals(catalog),day=today();
 root.querySelectorAll<HTMLButtonElement>("[data-deal]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.deal),d=list[i];if(!d)return;
  const claim=()=>{
   const s=load();if(day!==today()||s.claimed.includes(i)||!wallet.canGive(d))return;
   if((d.pay==="coin"||d.pay==="gem")&&!wallet.pay(d.pay,d.price)){b.disabled=false;b.textContent="Kurang";return;}
   s.claimed.push(i);store();wallet.give(d);refresh();
  };
  if(d.pay!=="video")return claim();
  b.disabled=true;let left=5;
  const tick=()=>{if(!b.isConnected)return;if(left===0)return claim();b.textContent=`Simulasi ${left--}…`;setTimeout(tick,1000);};tick();
 });
 root.querySelectorAll<HTMLButtonElement>("[data-ticket]").forEach(b=>b.onclick=()=>{
  if(!wallet.pay("gem",Number(b.dataset.cost))){b.textContent="Gem kurang";return;}
  load().tickets=extraTickets()+Number(b.dataset.ticket);store();refresh();
 });
}
