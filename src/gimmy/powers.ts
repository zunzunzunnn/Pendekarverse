// Skill pasif tiap bed: selalu aktif, mengusir pengganggu tertentu. Plus resep combo.
export type Guard = { name: string; icon: string; blocks: string[]; story: string };
export const BED_GUARDS: Record<string, Guard> = {
  daun: { name: "Kipas Daun", icon: "🍃", blocks: ["leaf"], story: "Menepis daun jatuh sebelum kena Gimiy." },
  daun2: { name: "Daun Rimbun", icon: "🌿", blocks: ["leaf", "mosquito"], story: "Menghalau daun dan nyamuk." },
  ranting: { name: "Sabetan Ranting", icon: "🪵", blocks: ["spider", "leaf"], story: "Menyapu laba-laba dan daun." },
  goa: { name: "Gema Goa", icon: "🔊", blocks: ["frog", "mosquito"], story: "Gema goa bikin katak dan nyamuk kabur." },
  kasur: { name: "Selimut Wangi", icon: "🌼", blocks: ["ant", "termite", "mosquito"], story: "Semut, rayap, dan nyamuk nggak berani dekat." },
  hamok: { name: "Ayunan", icon: "💨", blocks: ["caterpillar", "grasshopper", "ant"], story: "Ayunan melempar ulat, belalang, dan semut." },
  bunga: { name: "Madu Bunga", icon: "🍯", blocks: ["bee", "wasp", "leaf"], story: "Lebah dan tawon sibuk minum madu." },
  kelapa: { name: "Batok Kelapa", icon: "🥥", blocks: ["gecko", "snail", "spider", "leaf"], story: "Batok keras menahan cicak, siput, dan laba-laba." },
  jamur: { name: "Spora Jamur", icon: "🍄", blocks: ["fly", "stinkbug", "bee", "wasp", "mosquito"], story: "Spora mengusir serangga bersayap yang bau dan bising." },
  pohon: { name: "Penjaga Pohon", icon: "🌳", blocks: ["stag", "mantis", "dragonfly", "frog", "spider", "leaf"], story: "Pohon tua menjaga Gimiy dari pengganggu besar." },
};
const seen = new WeakMap<object, number>();
// Pengganggu dibiarkan terlihat 0,8 detik dulu supaya aksi bed-nya kelihatan.
export function shouldRepel(bed: string, entity: { type: string }, now: number) {
  if (!BED_GUARDS[bed]?.blocks.includes(entity.type)) return false;
  const first = seen.get(entity);
  if (first === undefined) seen.set(entity, now);
  return first !== undefined && now - first >= 0.8;
}
export function repelFx(icon: string, target: Element, calm: boolean) {
  const from = document.querySelector("#character-anchor")?.getBoundingClientRect(), to = target.getBoundingClientRect();
  if (calm || !from) return;
  const el = document.createElement("i");
  el.textContent = icon;
  el.style.cssText = "position:fixed;left:0;top:0;z-index:57;pointer-events:none;font-style:normal;font-size:40px";
  document.body.appendChild(el);
  el.animate([
    { translate: `${from.left + from.width / 2 - 20}px ${from.top + from.height / 2}px`, scale: 0.5, rotate: "0deg" },
    { translate: `${to.left}px ${to.top}px`, scale: 1.5, rotate: "360deg", offset: 0.7 },
    { translate: `${to.left}px ${to.top - 40}px`, scale: 2, opacity: 0 },
  ], { duration: 500 }).onfinish = () => el.remove();
}
export function recipe(last: string[]) {
  if (last.length < 3) return null;
  const kinds = new Set(last).size;
  if (kinds === 3) return { name: "Prasmanan! 3 jenis beda", heal: 6, coins: 5 };
  if (kinds === 1) return { name: "Triple! 3 jenis sama", heal: 0, coins: 12 };
  return null;
}
export function banner(text: string, top = 30) {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = `position:fixed;left:50%;top:${top}%;translate:-50% 0;z-index:58;pointer-events:none;white-space:nowrap;padding:5px 16px;border-radius:99px;background:#4a2b16e6;border:2px solid #ffdc8a;color:#fff2cf;font:700 16px Fredoka,system-ui`;
  document.body.appendChild(el);
  el.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.08, offset: 0.15 }, { opacity: 1, scale: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1600 }).onfinish = () => el.remove();
}
