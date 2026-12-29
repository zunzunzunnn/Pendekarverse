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

// Animasi satu layar untuk tiap skill.
export function bedFx(p: Power, calm: boolean) {
  if (calm) return;
  const make = (css: string, text: string, frames: Keyframe[], duration: number, delay = 0) => {
    const el = document.createElement("i");
    el.textContent = text;
    el.style.cssText = "position:fixed;pointer-events:none;z-index:57;font-style:normal;" + css;
    document.body.appendChild(el);
    el.animate(frames, { duration, delay, fill: "both", easing: "ease-in-out" }).onfinish = () => el.remove();
  };
  if (p.shield) make("left:50%;top:58%;width:40vmin;height:40vmin;margin:-20vmin;border-radius:50%;border:5px solid #9fe8ff;box-shadow:0 0 30px #9fe8ff,inset 0 0 30px #9fe8ff", "",
    [{ scale: 0.2, opacity: 0 }, { scale: 1.15, opacity: 1 }, { scale: 1, opacity: 0 }], 1200);
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * 100, d = i * 45;
    if (p.sweep) make(`left:0;top:${20 + i * 4}%;font-size:34px`, p.icon,
      [{ translate: "-60px 0", rotate: "0deg" }, { translate: "110vw -40px", rotate: "720deg" }], 800, d);
    else if (p.heal) make(`left:${x}%;top:100%;font-size:28px`, p.icon,
      [{ translate: "0 0", opacity: 1 }, { translate: `${Math.sin(i) * 60}px -75vh`, opacity: 0 }], 1300, d);
    else make(`left:${x}%;top:-40px;font-size:30px`, p.icon,
      [{ translate: "0 0", rotate: "0deg" }, { translate: "0 110vh", rotate: "360deg" }], 1200, d);
  }
}
