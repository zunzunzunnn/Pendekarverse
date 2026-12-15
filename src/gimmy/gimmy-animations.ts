import manifest from "./sprite-manifest2.json";
import compact from "./sprite-manifest-compact.json";
const variants = new WeakMap<HTMLImageElement, "full" | "compact" | "still">();
export type GimmyAnim = keyof typeof manifest;
const base = import.meta.env.BASE_URL;
const cache = new Map<GimmyAnim, Promise<HTMLImageElement>>();
export const gimmyAnimationPaths = Object.keys(manifest).map((name) =>
  gimmyAnimationPath(name),
);
function gimmyAnimationPath(name: string) {
  return `gimmy/sprites2/${name}.webp`;
}

export function animMeta(name: GimmyAnim) {
  return manifest[name];
}
export function animDuration(name: GimmyAnim) {
  const m = manifest[name];
  return m.count / m.fps;
}
export function loadGimmyAnim(name: GimmyAnim) {
  let p = cache.get(name);
  if (!p) {
    if (cache.size >= 2) cache.delete(cache.keys().next().value!);
    p = (async () => {
      const m = manifest[name];
      const small = compact[name];
      for (const variant of ["full", "compact", "still"] as const) {
        const suffix = variant === "full" ? "" : "-" + variant;
        const url = base + "gimmy/sprites2/" + name + suffix + ".webp";
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            const timer = window.setTimeout(() => reject(new Error("Image timeout")), 12000);
            image.onload = () => { clearTimeout(timer); resolve(image); };
            image.onerror = () => { clearTimeout(timer); reject(new Error("Image load failed")); };
            image.src = url;
          });
          const meta = variant === "compact" ? small : m;
          if (variant !== "still" && (img.naturalWidth < meta.width * meta.cols || img.naturalHeight < meta.height * Math.ceil(meta.count / meta.cols))) continue;
          variants.set(img, variant);
          return img;
        } catch (error) {
          console.warn("Gimiy sprite fallback", name, variant, error);
        }
      }
      throw new Error(`Animasi ${name} gagal dimuat`);
    })();
    cache.set(name, p);
    p.catch(() => cache.delete(name));
  }
  return p;
}
export function drawGimmyAnim(
  canvas: HTMLCanvasElement,
  name: GimmyAnim,
  image: HTMLImageElement,
  time: number,
  once = false,
) {
  const m = manifest[name];
  const frame = once
    ? Math.min(m.count - 1, Math.floor(time * m.fps))
    : Math.floor(time * m.fps) % m.count;
  if (canvas.width !== m.width || canvas.height !== m.height) {
    canvas.width = m.width;
    canvas.height = m.height;
  }
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const variant = variants.get(image);
  if (variant === "still") {
    ctx.drawImage(image, 0, 0, m.width, m.height);
    return;
  }
  const source = variant === "compact" ? compact[name] : m;
  ctx.drawImage(
    image,
    (frame % source.cols) * source.width,
    Math.floor(frame / source.cols) * source.height,
    source.width,
    source.height,
    0,
    0,
    m.width,
    m.height,
  );
}
