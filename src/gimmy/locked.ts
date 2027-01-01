import { album, NEED } from "./album";
import { bugMastery } from "./mastery";
const lockSrc=import.meta.env.BASE_URL+"gimmy/custom-ui/lock.png";
// Coming soon: cards are previews, not playable data.
export const BUG_GROUPS = ["Penjaga Malam", "Rawa Berkabut", "Puncak Kanopi", "Goa Kristal", "Taman Mimpi"];
export const BED_GROUPS = ["Sarang Hutan", "Pondok Desa", "Negeri Awan"];
export const SKIN_GROUPS = ["Nusantara", "Penjelajah", "Musim & Cuaca", "Fantasi", "Legenda"];
const TINTS = ["#1f8a70", "#7a4fc4", "#c4622d", "#2b6fb8", "#b03a6b"];
const FIRST = ["Lumi", "Zarok", "Nimbu", "Vexa", "Orin", "Kirana", "Braska", "Selu", "Mora", "Tavi"];
const LAST = ["sayap", "tanduk", "bara", "embun", "kabut", "rimba", "kristal", "senja", "petir", "bulan"];
const fantasy = (n: number) => `${FIRST[n % 10]} ${LAST[(n + Math.floor(n / 10) * 3) % 10]}`;
export function lockedGroups(count: number, groups: string[], art: string[] = [], bugs = false, names: string[] = []) {
  const size = Math.ceil(Math.max(0, count) / groups.length);
  const owned = bugs ? album() : {};
  return groups.map((name, g) => {
    const n = Math.max(0, Math.min(size, count - g * size));
    const cards = Array.from({ length: n }, (_, i) => {
      const index=g*size+i;
      const label=names[index]||(bugs?fantasy(index):name+" "+(i+1));
      const src=art.length?(art[index]??""):"";
      const copies=owned[index]??0,unlocked=bugs&&copies>=NEED;
      return `<button type="button" class="kx-card kx-soon ${unlocked?"kx-open":""}" data-album="${bugs?"1":"0"}" data-bed-preview="${groups===BED_GROUPS?"1":"0"}" data-skin-preview="${groups===SKIN_GROUPS?"1":"0"}" data-group="${name}" data-name="${label}" data-copies="${copies}" aria-label="${label}, ${unlocked?"terkumpul":"terkunci"}">${src?`<img class="soon-art" src="${src}" alt="" loading="lazy" decoding="async"/>`:unlocked?"<span class=\"album-symbol\">✦</span>":""}${unlocked?"":`<span class="bug-lock" aria-hidden="true"><img src="${lockSrc}" alt=""/></span>`}<b>${unlocked?"OWNED":"LOCKED"}</b>${bugs?`<span class="kx-meter"><i style="width:${Math.min(100,copies/NEED*100)}%"></i><b>${copies}/${NEED}</b></span>`:""}</button>`;
    }).join("");
    return n ? `<section class="kx-group" style="background:${TINTS[g % TINTS.length]}"><h3>${name} · ${bugs?Array.from({length:n},(_,i)=>owned[g*size+i]??0).filter(v=>v>=NEED).length:0}/${n}</h3><div class="kx-grid">${cards}</div></section>` : "";
  }).join("");
}
const SKIN_PREVIEW_LORE:Record<string,string>={"Gimiy Minang":"Gimiy bernuansa budaya Minang yang suka beristirahat setelah menjelajah.","Gimiy Mawar Rimba":"Gimiy yang menemukan ketenangan di taman mawar tersembunyi.","Gimiy Pesta Tropis":"Gimiy ceria dengan semangat hutan tropis.","Gimiy Penjelajah Lumut":"Penjelajah kecil yang menyukai sudut rimba berlumut.","Gimiy Anggrek Ungu":"Gimiy pencinta anggrek yang tenang dan penuh rasa ingin tahu.","Gimiy Surya":"Gimiy dengan semangat hangat seperti cahaya matahari.","Gimiy Kristal Es":"Gimiy yang mencari tempat tidur sejuk di negeri kristal.","Gimiy Ombak Bunga":"Gimiy pemimpi yang menyukai bunga dan suasana pesisir.","Gimiy Taman Permen":"Gimiy ceria yang membayangkan taman penuh warna.","Gimiy Lentera Rimba":"Gimiy yang membawa cahaya kecil untuk petualangan malam.","Gimiy Penjelajah Senja":"Gimiy yang mulai menjelajah ketika matahari terbenam.","Gimiy Alkemis Daun":"Gimiy yang gemar meracik keajaiban dari tumbuhan hutan.","Gimiy Pemburu Hutan":"Gimiy yang lincah mencari serangga di rimba.","Gimiy Lebah Mengantuk":"Gimiy kecil yang ingin beristirahat di antara bunga.","Gimiy Jamur Lentera":"Gimiy yang menyukai jamur bercahaya di malam hari.","Gimiy Penari Mahkota":"Gimiy yang membawa keceriaan dengan gaya istimewa.","Gimiy Penjaga Hutan":"Gimiy yang menjaga sudut rimba favoritnya tetap tenang.","Gimiy Bunga Nusantara":"Gimiy yang terinspirasi ragam bunga Indonesia.","Gimiy Penjelajah Batik":"Gimiy yang membawa nuansa batik dalam petualangannya.","Gimiy Pesisir":"Gimiy yang suka mendengar suara ombak sebelum tidur."};
addEventListener("click", (event) => {
 const card=event.target instanceof Element?event.target.closest<HTMLElement>(".kx-soon"):null;
 if(!card)return;
 const popup=document.createElement("dialog");
 const isBug=card.dataset.album==="1",unlocked=card.classList.contains("kx-open");
 const copies=Math.max(0,Number(card.dataset.copies)||0);
 const source=card.querySelector<HTMLImageElement>(".soon-art");
 if(isBug){
  const current=bugMastery(0,1),next=bugMastery(10,2);
  popup.className="bug-upgrade-popup kxp-popup kxp-rare soon-detail";
  const stat=(name:string,value:string,bonus:string)=>`<div><small>${name}</small><b>${value}</b><em>${bonus}</em></div>`;
  popup.innerHTML=`<button class="close round-button" aria-label="Tutup">×</button><div class="kxp"><div class="kxp-left"><div class="kxp-stage"><span class="evo">${source?'<img class="bug-popup-art" alt="">':'<span class="soon-placeholder">?</span>'}</span>${unlocked?"":`<span class="bug-lock"><img src="${lockSrc}" alt="Terkunci"></span>`}</div><strong>LEVEL 1</strong><span class="kx-meter"><i style="width:${Math.min(100,copies/NEED*100)}%"></i><b>${copies}/${NEED} KARTU</b></span></div><div class="kxp-right"><h2></h2><span class="kxp-tag">LOCKED · PREVIEW</span><p class="soon-description"></p><div class="kxp-stats">${stat("KOIN",`+${current.coinPercent}%`,`Lv.2 +${next.coinPercent}%`)}${stat("SKOR",`+${current.scorePercent}%`,`Lv.2 +${next.scorePercent}%`)}${stat("SLEEP",`+${current.sleep.toFixed(1)}`,`Lv.2 +${next.sleep.toFixed(1)}`)}</div><ol class="kxp-road"><li class="done"><span>Sekarang</span><b>1</b></li><li><span>Upgrade</span><b>2</b></li><li><span>Evolusi</span><b>4</b></li><li><span>Evolusi</span><b>7</b></li></ol><button class="primary" disabled>LOCKED</button><small>Preview mengikuti rumus mastery bug aktif. Belum memberi bonus gameplay atau dapat di-upgrade.</small></div></div>`;
  if(source)popup.querySelector<HTMLImageElement>(".bug-popup-art")!.src=source.src;
  popup.querySelector("h2")!.textContent=card.dataset.name??"Serangga baru";
  popup.querySelector(".soon-description")!.textContent=`Kelompok ${card.dataset.group} · ${unlocked?"Kartu terkumpul":copies+"/"+NEED+" kartu terkumpul"}. Menunggu rilis gameplay.`;
 }else if(card.dataset.bedPreview==="1"||card.dataset.skinPreview==="1"){
  const isSkin=card.dataset.skinPreview==="1";
  popup.className="bug-upgrade-popup kxp-popup kxp-rare bed-preview-detail";
  popup.innerHTML=`<button class="close round-button" aria-label="Tutup">×</button><div class="kxp"><div class="kxp-left"><div class="kxp-stage"><span class="evo">${source?'<img class="bug-popup-art" alt="">':'<span class="soon-placeholder">?</span>'}</span><span class="bug-lock"><img src="${lockSrc}" alt="Terkunci"></span></div><strong>LOCKED</strong></div><div class="kxp-right"><h2></h2><span class="kxp-tag">${isSkin?"SKIN":"BED"} COLLECTION · LOCKED</span><p class="soon-description"></p><div class="bed-preview-status"><b>Belum tersedia</b><small>${isSkin?"Skin ini masih terkunci dan belum bisa dipakai. Harga dan animasi gameplay belum tersedia.":"Bed ini masih terkunci. Efek, harga, dan upgrade akan ditambahkan saat dirilis."}</small></div><button class="primary" disabled>LOCKED</button></div></div>`;
  if(source)popup.querySelector<HTMLImageElement>(".bug-popup-art")!.src=source.src;
  popup.querySelector("h2")!.textContent=card.dataset.name??(isSkin?"Skin baru":"Bed baru");
  popup.querySelector(".soon-description")!.textContent=isSkin?(SKIN_PREVIEW_LORE[card.dataset.name??""]??"Gimiy dengan gaya baru untuk petualangan malam."):`Kelompok ${card.dataset.group} · Preview desain bed.`;
 }else{
  popup.className="soon-popup";
  popup.innerHTML=`<img alt="" hidden><h2></h2><p></p><button class="primary">Tutup</button>`;
  const img=popup.querySelector("img")!;
  if(source){img.src=source.src;img.hidden=false;}
  popup.querySelector("h2")!.textContent=card.dataset.name??"Locked";
  popup.querySelector("p")!.textContent=`Kelompok ${card.dataset.group} · Locked`;
 }
 popup.querySelector("button")!.onclick=()=>popup.close();
 popup.addEventListener("close",()=>popup.remove(),{once:true});
 document.body.appendChild(popup);popup.showModal();
});
