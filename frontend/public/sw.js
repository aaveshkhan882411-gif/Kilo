const CACHE_NAME = "growthai-shell-v7"
const STATIC_ASSETS = ["/", "/manifest.webmanifest", "/icon.svg?v=7", "/icon-192.png?v=7", "/icon-512.png?v=7"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  )
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  )
  self.clients.claim()
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  // Never cache cross-origin or authenticated API calls
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request)
      return cached || caches.match("/")
    })
  )
})
