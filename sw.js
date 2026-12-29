/* Permite abrir la app sin internet para mostrar el aviso. Solo guarda la portada y los iconos: nunca datos ni claves. */
var CAJA = "finanzas-1", FIJOS = ["/", "/manifest.json", "/icono-192.png", "/icono-180.png"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(function (c) { return c.addAll(FIJOS); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== CAJA; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  /* Lo de Google (la pantalla y los datos) pasa directo, sin tocarlo. */
  if (e.request.method !== "GET" || u.origin !== location.origin || FIJOS.indexOf(u.pathname) < 0) return;
  /* Primero internet, para tener siempre lo último; si no hay, la copia guardada. */
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copia = r.clone(); e.waitUntil(caches.open(CAJA).then(function (c) { return c.put(u.pathname, copia); })); }
    return r;
  }).catch(function () { return caches.match(u.pathname).then(function (r) { return r || Response.error(); }); }));
});
