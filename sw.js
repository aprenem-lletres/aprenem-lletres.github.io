// Guarda el joc a la tauleta perquè funcioni sense internet.
// Amb internet: sempre demana la versió més nova (si no ha canviat, GitHub respon "igual" i no es baixa res).
// Sense internet (o si la xarxa tarda més de 4 s): fa servir la còpia guardada.
var CACHE = "aprenem-202611300233";
var FITXERS = ["./", "index.html", "manifest.json", "icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FITXERS.map(function (f) { return new Request(f, { cache: "reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    var xarxa = fetch(e.request, { cache: "no-cache" }).then(function (resp) {
      if (resp && resp.ok) c.put(e.request, resp.clone());
      return resp;
    });
    var espera = new Promise(function (res) { setTimeout(res, 4000); });
    return Promise.race([xarxa, espera.then(function () { return null; })]).then(function (r) {
      return r || c.match(e.request, { ignoreSearch: true }).then(function (g) { return g || xarxa; });
    }).catch(function () {
      return c.match(e.request, { ignoreSearch: true });
    });
  }));
});
