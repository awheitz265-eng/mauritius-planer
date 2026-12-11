(() => {
  "use strict";
  const panel = document.getElementById("offline-panel");
  if (!panel) return;
  const base = new URL("./", document.currentScript.src);
  const workerURLs = [];
  if (base.pathname.endsWith("/dist/")) workerURLs.push(new URL("../inselkompass-entry-sw.js", base));
  workerURLs.push(new URL("sw.js", base));
  let readyPack = null;
  let busy = false;
  let revision = 0;
  const opener = document.getElementById("open-offline");

  panel.innerHTML = `
    <p class="offline-description">Lade alle Ausflüge, Fotos und Karten auf dieses Gerät. Deine Reisetage und deine Merkliste bleiben unterwegs verfügbar.</p>
    <p id="offline-status" role="status" aria-live="polite">Paketstatus wird geprüft …</p>
    <button type="button" id="offline-download" class="offline-action" disabled>Reise herunterladen</button>
    <p class="offline-online-note">Google Maps und die verlinkten Anbieter benötigen Internet.</p>
    <details class="offline-install"><summary>App zum Startbildschirm hinzufügen</summary>
      <p>Auf dem iPad findest du «Zum Home-Bildschirm» im Teilen-Menü von Safari. Öffne auf Android im Browsermenü «App installieren» oder «Zum Startbildschirm hinzufügen».</p>
      <p>Öffne die App danach über ihr Symbol. Lade das Paket dort, falls es als ungespeichert angezeigt wird.</p>
    </details>`;
  const status = panel.querySelector("#offline-status");
  const button = panel.querySelector("#offline-download");

  function show(message) {
    status.textContent = message;
    status.dataset.ready = String(Boolean(readyPack));
    if (opener) {
      const label = readyPack ? "Offline-Paket bereit · Optionen öffnen" : "Offline-Reise öffnen";
      opener.dataset.ready = String(Boolean(readyPack));
      opener.setAttribute("aria-label", label);
      opener.title = label;
    }
    button.disabled = busy;
    button.textContent = busy ? "Paket wird geladen …" : readyPack ? "Paket aktualisieren" : "Reise herunterladen";
  }
  function statusText(pack) {
    if (!pack) return "Auf diesem Gerät noch nicht gespeichert.";
    const size = new Intl.NumberFormat("de-CH", {maximumFractionDigits: 1}).format(pack.bytes / 1_000_000);
    return "Offline bereit · " + size + " MB auf diesem Gerät";
  }

  if (!window.isSecureContext || !("serviceWorker" in navigator) || !("caches" in window)) {
    status.textContent = "Offline-Speicherung erfordert HTTPS und einen Browser mit Service-Worker-Unterstützung.";
    return;
  }

  async function registration(create = false) {
    for (const script of workerURLs) {
      const scope = new URL("./", script);
      const existing = await navigator.serviceWorker.getRegistration(scope);
      if (existing?.scope === scope.href) {
        const own = [existing.active, existing.waiting, existing.installing].some(w => w?.scriptURL === script.href);
        if (own) return existing;
        continue; // Other sites can share this origin. Do not replace their worker.
      }
      if (!create) continue;
      if (script.pathname.endsWith("/inselkompass-entry-sw.js")) {
        // A folder named dist/ can also belong to a standalone installation.
        const probe = await fetch(script, {cache: "no-cache"}).catch(() => null);
        if (!probe?.ok || !(await probe.text()).includes('self.inselkompassAppPath = "dist/"')) continue;
      }
      return navigator.serviceWorker.register(script, {scope: scope.href, updateViaCache: "none"});
    }
    if (create) throw Error("Für diesen Pfad ist kein Service Worker verfügbar.");
    return null;
  }

  function activated(reg) {
    const worker = reg.active || reg.installing || reg.waiting;
    if (!worker) return Promise.reject(Error("Kein aktiver Service Worker"));
    if (worker.state === "activated") return Promise.resolve(worker);
    return new Promise((resolve, reject) => {
      function change() {
        if (!["activated", "redundant"].includes(worker.state)) return;
        worker.removeEventListener("statechange", change);
        if (worker.state === "activated") resolve(worker);
        else reject(Error("Service Worker konnte nicht starten"));
      }
      worker.addEventListener("statechange", change);
      change();
    });
  }

  async function ask(reg, action) {
    const worker = await activated(reg);
    return new Promise((resolve, reject) => {
      const {port1, port2} = new MessageChannel();
      const timer = setTimeout(() => { port1.close(); reject(Error("Antwort ausstehend")); }, 180_000);
      port1.onmessage = event => {
        clearTimeout(timer);
        port1.close();
        if (event.data?.ok) resolve(event.data.pack);
        else reject(Error("Paket konnte nicht vollständig gespeichert werden"));
      };
      worker.postMessage("inselkompass-" + action, [port2]);
    });
  }

  async function refresh() {
    if (busy) return;
    const started = ++revision;
    try {
      const reg = await registration();
      const pack = reg ? await ask(reg, "status") : null;
      if (busy || started !== revision) return;
      readyPack = pack;
      show(statusText(pack));
    } catch {
      if (!busy && started === revision) show("Der Paketstatus ist derzeit nicht verfügbar.");
    }
  }

  button.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    revision++;
    show("Reisepaket wird geprüft und vollständig heruntergeladen …");
    let message;
    let reg;
    try {
      reg = await registration(true);
      const previous = readyPack;
      readyPack = await ask(reg, "download");
      message = statusText(readyPack);
      if (previous && previous.version !== readyPack.version) message += ". Aktualisiert für den nächsten Start.";
    } catch {
      // Storage may also have been cleared by the browser since the panel last opened.
      readyPack = reg ? await ask(reg, "status").catch(() => null) : null;
      message = readyPack ? "Aktualisierung fehlgeschlagen. Dein vorheriges Paket ist weiterhin offline bereit."
        : "Download fehlgeschlagen. Prüfe Verbindung und freien Speicher und versuche es erneut.";
    } finally {
      busy = false;
      show(message);
    }
  });

  opener?.addEventListener("click", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  refresh();
})();
