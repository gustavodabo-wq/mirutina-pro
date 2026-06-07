const CACHE_NAME = 'rutina-v1';
const assets = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalar el Service Worker y guardar los archivos esenciales en la memoria
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('SW: Guardando archivos en caché de forma segura...');
      return cache.addAll(assets);
    })
  );
});

// Hacer que la app cargue desde la memoria del teléfono si no hay conexión
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(response => {
      // Devuelve el archivo desde la caché, o va a buscarlo a internet si no existe
      return response || fetch(e.request);
    })
  );
});