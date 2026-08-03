const CACHE_NAME = 'goose-shizo-v1';
// Список файлов для кэширования
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/style.css',
  '/style-spring.css',
  '/style-christmas.css',
  '/style-wabi-sabi.css',
  '/images/site.webmanifest',
  // Добавь пути к своим иконкам, если они в папке images
  '/images/android-chrome-192x192.png',
  '/images/android-chrome-512x512.png'
];

// Установка: кэшируем ресурсы
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Активация: чистим старый кэш
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

// Перехват запросов: сначала смотрим в кэше, потом в сети
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});