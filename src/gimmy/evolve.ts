import { celebrate } from "./celebrate";
// Evolusi mengikuti level upgrade: bentuk 2 di Lv.4, bentuk 3 di Lv.7.
export const stageOf = (level: number) => (level >= 7 ? 3 : level >= 4 ? 2 : 1);
export function showEvolution(img: string, name: string, stage: number, calm: boolean) {
  const el = document.createElement("dialog");
  el.className = "evo-popup";
  el.innerHTML = `<span class="evo evo${stage}"><img alt=""></span><h2></h2><button class="primary">Mantap!</button>`;
  el.querySelector("img")!.src = img;
  el.querySelector("h2")!.textContent = `${name} berevolusi!`;
  el.querySelector("button")!.onclick = () => el.close();
  el.addEventListener("close", () => el.remove(), { once: true });
  document.body.appendChild(el);
  el.showModal();
  celebrate(el, null, calm);
  if (!calm) el.querySelector(".evo")!.animate(
    [{ filter: "brightness(1)", scale: 1 }, { filter: "brightness(9)", scale: 0.5, rotate: "180deg" }, { filter: "brightness(9)", scale: 1.3, rotate: "360deg" }, { filter: "brightness(1)", scale: 1, rotate: "360deg" }],
    { duration: 1600 });
}
