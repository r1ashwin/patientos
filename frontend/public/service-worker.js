// Disabled in development to prevent Chrome extension caching errors
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", () => self.clients.claim());
