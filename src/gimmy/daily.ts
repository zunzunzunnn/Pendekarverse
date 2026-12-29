// Daily offer, daily deals (berganti tiap hari), dan tiket.
export type Kind = "coin" | "nectar" | "fan" | "shield";
type Pay = "free" | "video" | "coin" | "gem";
type Deal = { kind: Kind; amount: number; pay: Pay; price: number };
const KEY = "gimiy-daily";
const ICON: Record<Kind, string> = { coin: "🪙", nectar: "🍯", fan: "🪭", shield: "🛡️" };
const NAME: Record<Kind, string> = { coin: "Koin", nectar: "Nectar", fan: "Kipas", shield: "Shield" };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let memory = { date: "", claimed: [] as number[], tickets: 0 };
function load() {
  try { memory = { ...memory, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* pakai memori */ }
  if (memory.date !== today()) memory = { ...memory, date: today(), claimed: [] };
  return memory;
}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* abaikan */ } };
export function extraTickets(){return Math.max(0,Math.floor(Number(load().tickets)||0));}
export function useExtraTicket(){const n=extraTickets();if(!n)return false;memory.tickets=n-1;store();return true;}
function deals(): Deal[] {
  let seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 233280, 7);
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return (["free", "video", "coin", "coin", "gem", "gem"] as Pay[]).map((pay) => {
    const kind = (pay === "coin" ? ["nectar", "fan", "shield"][Math.floor(rand() * 3)] : ["coin", "nectar", "fan", "shield"][Math.floor(rand() * 4)]) as Kind;
    const amount = kind === "coin" ? 50 * (1 + Math.floor(rand() * 4)) : 1 + Math.floor(rand() * 3);
    const price = pay === "coin" ? amount * 40 : pay === "gem" ? 2 + Math.floor(rand() * 4) : 0;
    return { kind, amount, pay, price };
  });
}
const card = (title: string, art: string, qty: string, button: string) => `<div class="kx-offer"><b>${title}</b><span>${art}</span><em>${qty}</em>${button}</div>`;
const section = (title: string, tone: string, cards: string, note = "") => `<section class="kx-box kx-${tone}-box"><h3>${title}</h3>${note ? `<p>${note}</p>` : ""}<div class="kx-offers">${cards}</div></section>`;
export function dailyHtml() {
  const s = load();
  const offers = [["Paket Pemula", "🎁", "500 koin + 5 gem", "Rp15.000"], ["Paket Mimpi", "🧺", "1.500 koin + 25 gem", "Rp49.000"], ["Paket Sultan", "👑", "5.000 koin + 100 gem", "Rp149.000"]]
    .map(([t, a, q, p]) => card(t!, a!, q!, `<button disabled>${p}</button>`)).join("");
  const list = deals().map((d, i) => card(NAME[d.kind], ICON[d.kind], `×${d.amount}`,
    `<button data-deal="${i}" ${s.claimed.includes(i) ? "disabled" : ""}>${s.claimed.includes(i) ? "✓ Diambil" : d.pay === "free" ? "GRATIS" : d.pay === "video" ? "Simulasi video" : d.pay === "coin" ? `🪙 ${d.price}` : `💎 ${d.price}`}</button>`)).join("");
  const tickets = [[1, 5], [5, 20], [10, 35]].map(([n, p]) => card("Tiket", "🎟️", `×${n}`, `<button data-ticket="${n}" data-cost="${p}">💎 ${p}</button>`)).join("");
  return section("Daily Offer", "gold", offers, "Pembayaran rupiah belum aktif.") + section("Daily Deals", "green", list, "Berganti setiap hari.") + section("Tiket", "pink", tickets, `Tiket tambahan: ${s.tickets} 🎟️`);
}
export type Wallet = { pay: (currency: "coin" | "gem", price: number) => boolean; give: (kind: Kind, amount: number) => void };
export function bindDaily(root: HTMLElement, wallet: Wallet, refresh: () => void) {
  root.querySelectorAll<HTMLButtonElement>("[data-deal]").forEach((b) => (b.onclick = () => {
    const i = Number(b.dataset.deal), d = deals()[i]!, day = today();
    const claim = () => {
      const s = load();
      if (day !== today() || s.claimed.includes(i)) return;
      if ((d.pay === "coin" || d.pay === "gem") && !wallet.pay(d.pay, d.price)) { b.textContent = "Kurang"; return; }
      s.claimed.push(i); store(); wallet.give(d.kind, d.amount); refresh();
    };
    if (d.pay !== "video") return claim();
    b.disabled = true;
    let left = 5;
    const tick = () => {
      if (!b.isConnected) return;
      if (left === 0) return claim();
      b.textContent = `Simulasi ${left--}…`;
      setTimeout(tick, 1000);
    };
    tick();
  }));
  root.querySelectorAll<HTMLButtonElement>("[data-ticket]").forEach((b) => (b.onclick = () => {
    if (!wallet.pay("gem", Number(b.dataset.cost))) { b.textContent = "Gem kurang"; return; }
    load().tickets += Number(b.dataset.ticket); store(); refresh();
  }));
}
