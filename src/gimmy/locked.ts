export const BUG_GROUPS=["Penjaga Malam","Rawa Berkabut","Puncak Kanopi","Goa Kristal","Taman Mimpi"];
export const BED_GROUPS=["Sarang Hutan","Pondok Desa","Negeri Awan"];
export const SKIN_GROUPS=["Nusantara","Penjelajah","Musim & Cuaca","Fantasi","Legenda"];
const TINTS=["#1f8a70","#7a4fc4","#c4622d","#2b6fb8","#b03a6b"];
export function lockedGroups(count:number,groups:string[]){
 const size=Math.ceil(Math.max(0,count)/groups.length);
 return groups.map((name,g)=>{const n=Math.max(0,Math.min(size,count-g*size));return n?`<section class="kx-group" style="background:${TINTS[g%TINTS.length]}"><h3>${name} · 0/${n}</h3><div class="kx-grid">${Array.from({length:n},(_,i)=>`<span class="kx-card kx-soon" aria-label="${name} ${i+1}, terkunci"><i>🔒</i><b>???</b></span>`).join("")}</div></section>`:"";}).join("");
}
