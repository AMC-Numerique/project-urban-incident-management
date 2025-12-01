/**
 * Service Worker pour le mode offline-first
 */

const CACHE_NAME = 'urban-incidents-v1'
const urlsToCache = [
  '/',
  '/login',
  '/map',
  '/dashboard',
  '/incidents/new',
]

// Installation du Service Worker
self.addEventListener('install', (event) => {
  // Ne pas bloquer l'installation si certaines URLs échouent
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        urlsToCache.map(url => 
          cache.add(url).catch(err => {
            console.warn(`Failed to cache ${url}:`, err)
          })
        )
      )
    })
  )
  // Activer immédiatement le nouveau service worker
  self.skipWaiting()
})

// Activation du Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
  // Prendre le contrôle de toutes les pages immédiatement
  event.waitUntil(self.clients.claim())
})

// Stratégie: Network First, puis Cache
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes WebSocket et HMR
  if (event.request.url.includes('_next/webpack-hmr') || 
      event.request.url.includes('ws://') || 
      event.request.url.includes('wss://')) {
    return
  }

  // Ignorer les requêtes API (toujours aller au réseau)
  if (event.request.url.includes('/api/')) {
    return
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Mettre en cache la réponse si valide
        if (response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache)
          })
        }
        return response
      })
      .catch(() => {
        // Si le réseau échoue, utiliser le cache
        return caches.match(event.request)
      })
  )
})

