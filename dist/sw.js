/* The repository entry worker imports this file with a dist/ app path.
   A standalone deployment of dist/ registers it directly under its own scope. */
const appBase = new URL(self.inselkompassAppPath || "./", self.registration.scope);
const cachePrefix = "inselkompass:" + encodeURIComponent(appBase.pathname) + ":";
const metadataName = cachePrefix + "state";
const metadataKey = new URL("offline-active", appBase).href;
const indexURL = new URL("index.html", appBase).href;
let downloadInFlight = null;

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

async function activePack() {
  const state = await caches.open(metadataName);
  const response = await state.match(metadataKey);
  return response ? response.json() : null;
}

async function availablePack() {
  const pack = await activePack();
  if (!pack || !(await caches.has(pack.name))) return null;
  const cache = await caches.open(pack.name);
  return (await cache.keys()).length === pack.count ? pack : null;
}

async function downloadPack() {
  const response = await fetch(new URL("offline-pack.json", appBase), {cache: "no-store"});
  if (!response.ok) throw Error("Paketliste nicht erreichbar");
  const manifest = await response.json();
  if (!/^[a-f0-9]{64}$/.test(manifest.version) || !Array.isArray(manifest.files) ||
      !manifest.files.some(file => file.path === "index.html")) throw Error("Ungültige Paketliste");

  const urls = new Set();
  let bytes = 0;
  const requests = manifest.files.map(file => {
    const url = new URL(file.path, appBase);
    if (!url.href.startsWith(appBase.href) || url.search || url.hash || urls.has(url.href) ||
        !/^sha256-[A-Za-z0-9+/]{43}=$/.test(file.integrity) || !Number.isSafeInteger(file.bytes) ||
        file.bytes <= 0) throw Error("Ungültige Paketdatei");
    urls.add(url.href);
    bytes += file.bytes;
    return new Request(url, {cache: "reload", integrity: file.integrity, redirect: "error"});
  });
  const old = await availablePack();
  const name = cachePrefix + manifest.version;
  if (old?.name === name) return old;

  const cache = await caches.open(name);
  const pack = {name, version: manifest.version, count: requests.length, bytes};
  try {
    // addAll only commits when every response is successful and passes its SHA-256 check.
    await cache.addAll(requests);
    const state = await caches.open(metadataName);
    await state.put(metadataKey, Response.json(pack));
  } catch (error) {
    // A previous completed download (including a repair of its cache) stays accessible.
    if ((await activePack())?.name !== name) await caches.delete(name);
    throw error;
  }
  // Keep the previous generation for requests that started during the switch.
  // Failure to reclaim an older cache does not invalidate the completed update.
  try {
    const keys = await caches.keys();
    await Promise.allSettled(keys.filter(key => key.startsWith(cachePrefix) &&
      key !== metadataName && key !== name && key !== old?.name).map(key => caches.delete(key)));
  } catch { /* The next download can reclaim these caches. */ }
  return pack;
}

self.addEventListener("message", event => {
  const port = event.ports[0];
  if (!port || !["inselkompass-status", "inselkompass-download"].includes(event.data)) return;
  event.waitUntil((async () => {
    try {
      let pack;
      if (event.data === "inselkompass-download") {
        if (!downloadInFlight) downloadInFlight = downloadPack().finally(() => { downloadInFlight = null; });
        pack = await downloadInFlight;
      } else {
        pack = await availablePack();
      }
      port.postMessage({ok: true, pack});
    } catch {
      port.postMessage({ok: false});
    }
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== appBase.origin) return;
  const scope = new URL(self.registration.scope);
  const nav = req.mode === "navigate";
  const repoEntry = nav && self.inselkompassAppPath && [scope.pathname,
    scope.pathname.replace(/\/$/, ""), scope.pathname + "index.html"].includes(url.pathname);
  const appEntry = nav && [appBase.pathname, appBase.pathname.replace(/\/$/, ""),
    appBase.pathname + "index.html"].includes(url.pathname);
  if (!repoEntry && !appEntry && !url.pathname.startsWith(appBase.pathname)) return;

  event.respondWith((async () => {
    try {
      const pack = await activePack();
      if (pack) {
        const cache = await caches.open(pack.name);
        if (repoEntry && await cache.match(indexURL)) return Response.redirect(appBase.href, 302);
        const cached = await cache.match(appEntry ? indexURL : url.origin + url.pathname);
        if (cached) return cached;
      }
    } catch { /* If cache storage is unavailable, the online site still works. */ }
    return fetch(req);
  })());
});
