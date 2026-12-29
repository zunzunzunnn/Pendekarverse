import { album, NEED } from "./album";
// Coming soon: cards are previews, not playable data.
export const BUG_GROUPS = ["Penjaga Malam", "Rawa Berkabut", "Puncak Kanopi", "Goa Kristal", "Taman Mimpi"];
export const BED_GROUPS = ["Sarang Hutan", "Pondok Desa", "Negeri Awan"];
export const SKIN_GROUPS = ["Nusantara", "Penjelajah", "Musim & Cuaca", "Fantasi", "Legenda"];
const TINTS = ["#1f8a70", "#7a4fc4", "#c4622d", "#2b6fb8", "#b03a6b"];
const FIRST = ["Lumi", "Zarok", "Nimbu", "Vexa", "Orin", "Kirana", "Braska", "Selu", "Mora", "Tavi"];
const LAST = ["sayap", "tanduk", "bara", "embun", "kabut", "rimba", "kristal", "senja", "petir", "bulan"];
const fantasy = (n: number) => `${FIRST[n % 10]} ${LAST[(n + Math.floor(n / 10) * 3) % 10]}`;
export function lockedGroups(count: number, groups: string[], art: string[] = [], bugs = false) {
  const size = Math.ceil(Math.max(0, count) / groups.length);
  const owned = bugs ? album() : {};
  return groups.map((name, g) => {
    const n = Math.max(0, Math.min(size, count - g * size));
    const cards = Array.from({ length: n }, (_, i) => {
      const index=g*size+i;
      const label=bugs?fantasy(index):name+" "+(i+1);
      const src=art.length?(art[index]??""):"";
      const copies=owned[index]??0,unlocked=bugs&&copies>=NEED;
      return `<button type="button" class="kx-card kx-soon ${unlocked?"kx-open":""}" data-album="${bugs?"1":"0"}" data-group="${name}" data-name="${label}" data-copies="${copies}" aria-label="${label}, ${unlocked?"terkumpul":"terkunci"}">${src?`<img src="${src}" alt="" loading="lazy" decoding="async"/>`:unlocked?"<span class=\"album-symbol\">✦</span>":""}<i>🔒</i><b>${unlocked?label:copies?`${copies}/${NEED}`:"???"}</b></button>`;
    }).join("");
    return n ? `<section class="kx-group" style="background:${TINTS[g % TINTS.length]}"><h3>${name} · ${bugs?Array.from({length:n},(_,i)=>owned[g*size+i]??0).filter(v=>v>=NEED).length:0}/${n}</h3><div class="kx-grid">${cards}</div></section>` : "";
  }).join("");
}
addEventListener("click", (event) => {
  const card = event.target instanceof Element ? event.target.closest<HTMLElement>(".kx-soon") : null;
  if (!card) return;
  const popup = document.createElement("dialog");
  popup.className = "soon-popup";
  popup.innerHTML = `<img alt="" hidden><h2></h2><p></p><button class="primary">Tutup</button>`;
  const source=card.querySelector("img"),img=popup.querySelector("img")!;
  if(source){img.src=source.src;img.hidden=false;}
  const unlocked=card.classList.contains("kx-open");
  if(unlocked)popup.classList.add("open");
  popup.querySelector("h2")!.textContent = (unlocked?"":"🔒 ")+card.dataset.name;
  popup.querySelector("p")!.textContent = `Kelompok ${card.dataset.group} · ${card.dataset.album==="1"?(unlocked?"Sudah terkumpul":`${card.dataset.copies}/${NEED} · Menangkan ronde untuk mendapat kartu`):"Segera hadir"}`;
  popup.querySelector("button")!.onclick = () => popup.close();
  popup.addEventListener("close", () => popup.remove(), { once: true });
  document.body.appendChild(popup);
  popup.showModal();
});
