// Skill tiap bed (aktif otomatis tiap 6 tangkapan) dan resep combo serangga.
export type Power = { name: string; icon: string; heal?: number; shield?: number; coins?: number; sweep?: number; fever?: number; move: "bounce" | "swing" | "spin" | "pulse" };
export const BED_POWERS: Record<string, Power> = {
  daun: { name: "Embun Pagi", icon: "💧", heal: 5, move: "bounce" },
  daun2: { name: "Daun Peluk", icon: "🍃", heal: 9, move: "pulse" },
  ranting: { name: "Sabet Ranting", icon: "🌿", sweep: 1, move: "swing" },
  goa: { name: "Kubah Goa", icon: "🪨", shield: 5, move: "pulse" },
  kasur: { name: "Tidur Pulas", icon: "💤", heal: 14, move: "bounce" },
  hamok: { name: "Ayunan", icon: "🌀", shield: 3, heal: 4, move: "swing" },
  bunga: { name: "Serbuk Emas", icon: "🌸", coins: 15, move: "spin" },
  kelapa: { name: "Lempar Kelapa", icon: "🥥", sweep: 2, move: "bounce" },
  jamur: { name: "Spora Pesta", icon: "🍄", fever: 6, move: "spin" },
  pohon: { name: "Amukan Pohon", icon: "🌳", sweep: 99, shield: 4, move: "swing" },
};
export function recipe(last: string[]) {
  if (last.length < 3) return null;
  const kinds = new Set(last).size;
  if (kinds === 3) return { name: "Prasmanan! 3 jenis beda", heal: 6, coins: 5 };
  if (kinds === 1) return { name: "Triple! 3 jenis sama", heal: 0, coins: 12 };
  return null;
}
const MOVES = {
  bounce: ["translateY(0)", "translateY(-28px)", "translateY(0)"],
  swing: ["rotate(0)", "rotate(-12deg)", "rotate(10deg)", "rotate(0)"],
  spin: ["rotate(0)", "rotate(360deg)"],
  pulse: ["scale(1)", "scale(1.18)", "scale(1)"],
};
export function banner(text: string, top = 30) {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = `position:fixed;left:50%;top:${top}%;translate:-50% 0;z-index:58;pointer-events:none;white-space:nowrap;padding:5px 16px;border-radius:99px;background:#4a2b16e6;border:2px solid #ffdc8a;color:#fff2cf;font:700 16px Fredoka,system-ui`;
  document.body.appendChild(el);
  el.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.08, offset: 0.15 }, { opacity: 1, scale: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1600 }).onfinish = () => el.remove();
}
export function moveBed(move: Power["move"], calm: boolean) {
  if (!calm) document.querySelector("#character-anchor")?.animate(MOVES[move].map((transform) => ({ transform })), { duration: 700, composite: "add" });
}
