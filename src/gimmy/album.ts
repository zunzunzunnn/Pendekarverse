// V15: three copies unlock an album card, completing a group gives 500 coins.
export const NEED=3;
const KEY="gimiy-album";
let memory:Record<string,number>={};
export function album():Record<string,number>{
 try{const value=JSON.parse(localStorage.getItem(KEY)??"null");if(value&&typeof value==="object"&&!Array.isArray(value))memory=Object.fromEntries(Object.entries(value).filter(([k,v])=>/^\d+$/.test(k)&&typeof v==="number"&&Number.isFinite(v)).map(([k,v])=>[k,Math.max(0,Math.min(NEED,Math.floor(v as number)))]));}catch{}
 return memory;
}
export function openAlbumChest(total:number,groups:string[],art:(n:number)=>string,reward:(coins:number)=>void){
 if(total<=0||!groups.length||document.querySelector(".album-popup"))return;
 const owned=album(),size=Math.ceil(total/groups.length);
 const area=(g:number)=>Array.from({length:Math.max(0,Math.min(size,total-g*size))},(_,i)=>g*size+i);
 const g=groups.findIndex((_,i)=>area(i).some(n=>(owned[n]??0)<NEED));
 if(g<0)return;
 const got:number[]=[];
 for(let i=0;i<3;i++){
  const left=area(g).filter(n=>(owned[n]??0)<NEED);
  if(!left.length)break;
  const n=left[Math.floor(Math.random()*left.length)]!;
  owned[n]=(owned[n]??0)+1;got.push(n);
 }
 try{localStorage.setItem(KEY,JSON.stringify(owned));}catch{}
 const complete=area(g).every(n=>(owned[n]??0)>=NEED);
 if(complete)reward(500);
 const popup=document.createElement("dialog");popup.className="album-popup";
 popup.innerHTML=`<h2>Kartu ${groups[g]}</h2><div>${got.map(n=>`<span>${art(n)?`<img src="${art(n)}" alt="">`:"<span class='album-symbol'>✦</span>"}<b>${owned[n]!>=NEED?"TERBUKA!":`${owned[n]}/${NEED}`}</b></span>`).join("")}</div>${complete?"<p>Area lengkap! +500 koin</p>":""}<button class="primary">Ambil</button>`;
 popup.querySelector("button")!.onclick=()=>popup.close();
 popup.addEventListener("close",()=>popup.remove(),{once:true});
 document.body.appendChild(popup);popup.showModal();
}

// V17 road reward. A completed album group gets its usual bonus, even if
// the final card came from the road rather than an album chest.
export function unlockNext(total:number,groups:string[],reward:(coins:number)=>void){
 const owned=album();
 for(let n=0;n<total;n++){
  if((owned[n]??0)>=NEED)continue;
  owned[n]=NEED;
  try{localStorage.setItem(KEY,JSON.stringify(owned));}catch{}
  if(groups.length){
   const size=Math.ceil(total/groups.length),start=Math.floor(n/size)*size;
   if(Array.from({length:Math.min(size,total-start)},(_,i)=>start+i).every(i=>(owned[i]??0)>=NEED))reward(500);
  }
  return n;
 }
 return null;
}

export function unlockAlbumCards(indices:readonly number[],total:number,groups:string[],reward:(coins:number)=>void){
 const owned=album(),size=Math.ceil(total/Math.max(1,groups.length)),changed:number[]=[],completed=new Set<number>();
 for(const n of indices){if(n<0||n>=total||(owned[n]??0)>=NEED)continue;owned[n]=NEED;changed.push(n);const start=Math.floor(n/size)*size;if(Array.from({length:Math.min(size,total-start)},(_,i)=>start+i).every(i=>(owned[i]??0)>=NEED))completed.add(start);}
 try{localStorage.setItem(KEY,JSON.stringify(owned));}catch{} for(const _ of completed)reward(500);return changed;
}
