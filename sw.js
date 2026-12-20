const VERSION = "1edb3ba6208833eea4";
const FILES = [
  "./assets/BarcodeScanner-BBkk3nzK.js",
  "./assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2",
  "./assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2",
  "./assets/esm-DhSBPbpK.js",
  "./assets/index-C2k5kCOC.js",
  "./assets/index-DXz1XfHY.css",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable.png",
  "./images/arista.webp",
  "./images/avena.webp",
  "./images/bowl.webp",
  "./images/couscous.webp",
  "./images/crema.webp",
  "./images/fagioli.webp",
  "./images/farro.webp",
  "./images/mandorle.webp",
  "./images/pancake.webp",
  "./images/pasta.webp",
  "./images/piatto.webp",
  "./images/pollo.webp",
  "./images/salmone.webp",
  "./images/toast.webp",
  "./images/yogurt.webp",
  "./index.html",
  "./manifest.webmanifest",
  "./mark.svg"
];
// VERSION e FILES sono generati dalla build per includere anche gli asset con hash.
const BASE = self.registration.scope
const PREFIX = `prepflow:${BASE}:`
const CACHE = PREFIX + VERSION
const INDEX = new URL('./index.html', BASE).href
const ASSETS = new Set(FILES.map(file => new URL(file, BASE).href))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll([...ASSETS].map(url => new Request(url, {cache:'reload'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    const old = names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
    await Promise.all(old.map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  const key = request.mode === 'navigate' && (url.href === BASE || url.href === INDEX) ? INDEX : url.href
  if (!ASSETS.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const cached = await cache.match(key)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) await cache.put(key,response.clone())
    return response
  })())
})
