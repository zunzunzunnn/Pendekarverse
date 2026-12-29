// Efek visual: partikel, angka melayang, getaran, meter combo, Fever.
let px = innerWidth / 2, py = innerHeight / 2;
for (const type of ["pointerdown", "pointermove", "pointerup"] as const) addEventListener(type, (e) => { px = e.clientX; py = e.clientY; }, true);

function spawn(css: string, frames: Keyframe[], ms: number, text = "") {
  const el = document.createElement("i");
  el.textContent = text;
  el.style.cssText = "position:fixed;pointer-events:none;z-index:60;font-style:normal;" + css;
  document.body.appendChild(el);
  el.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).onfinish = () => el.remove();
}

export function hitFx(label: string, combo: number, fever: boolean, calm: boolean) {
  const at = `left:${px}px;top:${py}px;`;
  spawn(at + "color:#fff2cf;font:800 22px system-ui;text-shadow:0 2px 6px #000", [
    { transform: "translate(-50%,-50%) scale(.6)", opacity: 1 },
    { transform: "translate(-50%,-220%) scale(1.2)", opacity: 0 },
  ], 850, label);
  if (calm) return;
  // Keep the V16 splash within the existing mobile performance budget.
  const low=document.body.dataset.quality==="low";
  for (let i=0;i<(low?3:7);i++){
    const a=Math.random()*Math.PI*2,d=25+Math.random()*55,size=8+Math.random()*14;
    spawn(at+`width:${size}px;height:${size}px;border-radius:50% 50% 45% 55%;background:${i%3?"#9be23c":"#d6f56a"}`,[
      {transform:"translate(-50%,-50%) scale(.4)",opacity:1},
      {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1)`,opacity:1,offset:.4},
      {transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+60}px) scaleY(1.6) scaleX(.5)`,opacity:0}
    ],650);
  }
  const count = low ? 1 : Math.min(6 + combo, 5);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, d = 40 + Math.random() * 50;
    const color = fever ? `hsl(${i * 40},90%,65%)` : i % 2 ? "#ffe08a" : "#9ff0c0";
    spawn(at + `width:9px;height:9px;border-radius:50%;background:${color};box-shadow:0 0 8px ${color}`, [
      { transform: "translate(-50%,-50%)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 },
    ], 550);
  }
}

export function comboBar(combo: number, fever: boolean) {
  document.querySelector(".fx-combo")?.remove();
  if (combo < 2) return;
  const el = document.createElement("div");
  el.className = "fx-combo";
  el.textContent = fever ? `FEVER! koin x2 · ${combo}` : `COMBO x${combo}`;
  el.style.cssText = `position:fixed;left:50%;top:18%;translate:-50% 0;z-index:55;pointer-events:none;font:800 20px system-ui;color:${fever ? "#ff9de2" : "#ffe08a"};text-shadow:0 2px 6px #000;text-align:center`;
  const bar = document.createElement("div");
  bar.style.cssText = "height:6px;margin-top:4px;border-radius:3px;background:currentColor";
  el.appendChild(bar);
  document.body.appendChild(el);
  bar.animate([{ width: "100%" }, { width: "0%" }], { duration: 7000, fill: "forwards" }).onfinish = () => el.remove();
}

export function hurtFx(calm: boolean) {
  document.querySelector(".fx-combo")?.remove();
  spawn("inset:0;box-shadow:inset 0 0 90px 25px #e0443a", [{ opacity: 1 }, { opacity: 0 }], 500);
  if (!calm) document.querySelector("#app")?.animate(
    [0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 350 });
}
