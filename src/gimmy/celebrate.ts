// Animasi buka hadiah: kilat, sinar berputar, item memantul, dan confetti.
export function celebrate(host: HTMLElement, hero: Element | null, calm: boolean) {
  if (calm || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  host.querySelectorAll(".fx-party").forEach((x) => x.remove());
  const layer = document.createElement("div");
  layer.className = "fx-party";
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:90";
  host.appendChild(layer);
  const add = (css: string, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
    const el = document.createElement("i");
    el.style.cssText = "position:absolute;" + css;
    layer.appendChild(el);
    el.animate(frames, { fill: "both", ...opts });
  };
  add("left:50%;top:45%;width:90vmax;height:90vmax;margin:-45vmax;border-radius:50%;mix-blend-mode:screen;background:repeating-conic-gradient(#ffe9a055 0 10deg,transparent 10deg 24deg);mask-image:radial-gradient(#000 10%,transparent 60%)",
    [{ rotate: "0deg", scale: 0.2, opacity: 0 }, { opacity: 1, scale: 1, offset: 0.2 }, { rotate: "120deg", opacity: 0 }], { duration: 2600 });
  add("inset:0;background:#fff", [{ opacity: 0.9 }, { opacity: 0 }], { duration: 350 });
  const colors = ["#ff5a7a", "#ffd23f", "#4fd1ff", "#8be04e", "#c48bff"];
  for (let i = 0; i < (document.body.dataset.quality==="low"?14:30); i++) {
    const left = i % 2 === 0, dx = (left ? 1 : -1) * (10 + Math.random() * 55), up = 45 + Math.random() * 50;
    add(`left:${left ? 0 : 100}%;top:100%;width:9px;height:15px;border-radius:2px;background:${colors[i % 5]}`, [
      { translate: "0 0", rotate: "0deg", opacity: 1 },
      { translate: `${dx}vw ${-up}vh`, rotate: "540deg", opacity: 1, offset: 0.45, easing: "ease-in" },
      { translate: `${dx * 1.2}vw ${-up + 60}vh`, rotate: "1080deg", opacity: 0 },
    ], { duration: 1800 + Math.random() * 900, delay: Math.random() * 200, easing: "ease-out" });
  }
  hero?.animate([{ scale: 0, rotate: "-25deg" }, { scale: 1.35, rotate: "8deg", offset: 0.55 }, { scale: 0.9, rotate: "-4deg", offset: 0.75 }, { scale: 1, rotate: "0deg" }], { duration: 750 });
  setTimeout(() => layer.remove(), 3000);
}
