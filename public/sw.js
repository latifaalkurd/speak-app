// Minimal service worker so the app can be installed on a phone.
// It does not cache anything yet (conversations need the internet anyway).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
