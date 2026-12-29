// Kartu hadiah chest dan angka yang bergerak.
export function dropCard(art: string, label: string, rarity: string) {
  return `<span class="kx-card kx-${rarity}"><span class="kx-icon">${art}<span class="asset-count">${label.replace(/^×/,"x")}</span></span></span>`;
}
export function countUp(root: Element, from: number, to: number, target: number | null, calm: boolean) {
  const meter = root.querySelector(".kx-meter")!, fill = meter.querySelector("i")!, text = meter.querySelector("b")!;
  const draw = (v: number) => {
    text.textContent = target ? `${v} / ${target}` : String(v);
    fill.style.width = `${target ? Math.min(100, (v / target) * 100) : 100}%`;
    meter.classList.toggle("ready", !!target && v >= target);
  };
  draw(calm ? to : from);
  if (calm) return;
  const start = performance.now() + 350;
  const step = (now: number) => {
    const t = Math.max(0, Math.min(1, (now - start) / 900));
    draw(Math.round(from + (to - from) * t));
    if (t < 1 && text.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
