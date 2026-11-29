// Share-target service worker: WhatsApp-ൽ നിന്ന് വരുന്ന ചിത്രം സൂക്ഷിച്ച് പേജിലേക്ക് മാറ്റുന്നു
var CACHE = "share-target-v1";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (event.request.method === "POST" && url.pathname.endsWith("/share-target")) {
    event.respondWith((async function () {
      var base = self.registration.scope;               // https://theyyamcalendar.in/submit/
      var fd = await event.request.formData();
      var files = fd.getAll("notice").filter(function (f) { return f && f.size; });

      var cache = await caches.open(CACHE);
      var old = await cache.keys();
      for (var k = 0; k < old.length; k++) await cache.delete(old[k]);

      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        await cache.put(
          base + "_shared/" + i + "?name=" + encodeURIComponent(f.name || ("notice" + i)),
          new Response(f, { headers: { "Content-Type": f.type || "image/jpeg" } })
        );
      }
      return Response.redirect(base + "?shared=" + files.length, 303);
    })());
  }
});
