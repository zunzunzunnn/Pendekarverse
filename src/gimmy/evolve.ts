// Evolusi serangga: tahap 2 di 10 tangkapan, tahap 3 di 30.
export const stageOf = (count: number) => (count >= 30 ? 3 : count >= 10 ? 2 : 1);
export function showEvolution(img: string, name: string, stage: number, calm: boolean) {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;inset:0;z-index:70;pointer-events:none;display:grid;place-content:center;justify-items:center;background:#06141acc;color:#fff2cf;font:700 24px Fredoka,system-ui;text-align:center";
  el.innerHTML = `<img alt="" style="width:150px;height:150px;object-fit:contain"><div></div>`;
  const art = el.querySelector("img")!;
  art.src = img;
  el.querySelector("div")!.textContent = `${name} berevolusi! ${"★".repeat(stage)}`;
  document.body.appendChild(el);
  if (!calm) art.animate(
    [{ filter: "brightness(1)", scale: 1 }, { filter: "brightness(8)", scale: 0.6, rotate: "180deg" }, { filter: "brightness(8)", scale: 1.5, rotate: "360deg" }, { filter: `brightness(1) drop-shadow(0 0 18px ${stage > 2 ? "#ff7be0" : "#7be0ff"})`, scale: 1.25, rotate: "360deg" }],
    { duration: 1500, fill: "forwards" });
  el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2200 }).onfinish = () => el.remove();
}
