const base = import.meta.env.BASE_URL;
const loaded = new Set<string>();
const failed = new Set<string>();

export function startupAssets() {
 return ["gimmy/logo.webp","gimmy/sprites2/sleep1-compact.webp?rev=2"];
}

export async function preloadAssets(
  paths: string[],
  progress = (_done: number, _total: number) => {},
) {
  let next = 0;
  let done = 0;
  const failures: string[] = [];
  progress(0, paths.length);
  await Promise.all(
    Array.from({ length: Math.min(5, paths.length) }, async () => {
      while (next < paths.length) {
        const path = paths[next++];
        try {
          if (!loaded.has(path)) {
            const response = await fetch(base + path, {
              cache: failed.has(path) ? "reload" : "force-cache",
              signal: AbortSignal.timeout(45000),
            });
            if (!response.ok)
              throw new Error(`HTTP ${response.status}: ${path}`);
            // Drain the complete response so it is available in the browser cache.
            await response.arrayBuffer();
            loaded.add(path);
            failed.delete(path);
          }
        } catch (error) {
          failed.add(path);
          failures.push(path);
          console.warn("Gimiy asset preload failed:", path, error);
        } finally {
          progress(++done, paths.length);
        }
      }
    }),
  );
  if (failures.length) console.warn("Gimiy will retry assets on demand:", failures);
}
