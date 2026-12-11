(async () => {
  "use strict";
  const link = document.getElementById("continue");
  const status = document.getElementById("start-status");
  function ask(worker, action, timeout) {
    return new Promise((resolve, reject) => {
      const {port1, port2} = new MessageChannel();
      const timer = setTimeout(() => {
        port1.close();
        reject(Error("Zeitüberschreitung"));
      }, timeout);
      port1.onmessage = ({data}) => {
        clearTimeout(timer);
        port1.close();
        if (data?.ok) resolve(data.pack);
        else reject(Error("Paket nicht verfügbar"));
      };
      worker.postMessage("inselkompass-" + action, [port2]);
    });
  }
  try {
    const worker = navigator.serviceWorker?.controller;
    const base = new URL("./", location.href);
    const ownScripts = [new URL("sw.js", base).href];
    if (base.pathname.endsWith("/dist/")) ownScripts.push(new URL("../inselkompass-entry-sw.js", base).href);
    if (navigator.onLine && worker && ownScripts.includes(worker.scriptURL) && await ask(worker, "status", 3000)) {
      status.textContent = "Dein gespeichertes Reisepaket wird auf Aktualisierungen geprüft.";
      await ask(worker, "download", 45000);
    }
  } catch {
    status.textContent = "Das Offline-Paket konnte nicht aktualisiert werden. Der Planer wird mit dem verfügbaren Stand geöffnet.";
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  location.replace(link.href);
})();
