/* ==========================================================================
   ResQPath — Offline Service Worker (PWA Engine)
   Cache-First & Offline Fallback for Emergency Situations
   ========================================================================== */

const CACHE_NAME = "resqpath-v1.0.0";

const ASSETS_TO_CACHE = [
  "./",
  "./splash.html",
  "./signup.html",
  "./signin.html",
  "./forgot-password.html",
  "./onboarding.html",
  "./index.html",
  "./nearby-services.html",
  "./emergency-call.html",
  "./alerts.html",
  "./find-safest-area.html",
  "./live-map.html",
  "./need-help.html",
  "./help-status.html",
  "./volunteers.html",
  "./profile.html",
  "./contacts.html",
  "./css/styles.css",
  "./js/data.js",
  "./js/script.js",
  "./js/supabase-client.js",
  "./manifest.json",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://a.tile.openstreetmap.org/13/7074/3990.png"
];

// 1. Install Event: Cache all critical emergency assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[ResQPath SW] Pre-caching emergency core assets...");
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn("[ResQPath SW] Partial cache add warning:", err);
      });
    }).then(() => self.skipWaiting())
  );
});

// 2. Activate Event: Clean up old cache versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log("[ResQPath SW] Deleting legacy cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Fetch Event: Stale-While-Revalidate with Offline Fallback
self.addEventListener("fetch", (event) => {
  // Ignore non-GET requests
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached asset immediately, but update cache in background
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkResponse);
            });
          }
        }).catch(() => {
          // Offline mode active
        });
        return cachedResponse;
      }

      // If not in cache, fetch over network & cache result
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== "basic") {
          return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
        // Offline fallback for HTML navigation requests
        if (event.request.headers.get("accept").includes("text/html")) {
          return caches.match("./index.html") || caches.match("./splash.html");
        }
      });
    })
  );
});
