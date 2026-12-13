'use strict';

// 每次发布清单内的内容变更都要递增版本。同域下的不同项目目录各用自己的缓存。
const CACHE_VERSION = 'v4';
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'xinjianer:' + encodeURIComponent(SCOPE) + ':';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const appURL = path => new URL(path, SCOPE).href;
const REQUIRED = [
  'index.html',
  'games/01-inkblot/index.html',
  'games/02-mood-palette/index.html',
  'games/03-worry-shredder/index.html',
  'games/04-boundary-theater/index.html',
  'games/04-boundary-theater/chat.js',
  'games/05-mind-untangle/index.html',
  'games/06-ripple-pond/index.html',
  'games/07-my-island/index.html',
  'games/07-my-island/objects.js',
  'games/07-my-island/scene.js',
  'games/07-my-island/island.js',
  'games/08-lakeside-photo/index.html',
  'games/08-lakeside-photo/scene.js',
  'games/08-lakeside-photo/camera.js',
  'games/09-rain-window/index.html',
  'games/09-rain-window/window.js',
  'games/09-rain-window/sound.js',
  'manifest.json',
  'shared/theme.css',
  'shared/core.js',
  'shared/journal.js',
  'shared/art/lake.jpg',
  'shared/art/01.png',
  'shared/art/02.png',
  'shared/art/03.png',
  'shared/art/04.png',
  'shared/art/05.png',
  'shared/art/06.png',
  'shared/art/07.png',
  'shared/art/08.png',
  'shared/art/09.png',
  'shared/icons/icon-192.png',
  'shared/icons/icon-512.png',
  'shared/icons/apple-touch-icon.png'
].map(appURL);
const ART_NOTES = appURL('shared/art/README.md');
const STATIC_URLS = new Set([...REQUIRED, ART_NOTES]);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const fresh = url => new Request(url, { cache:'reload', mode:'same-origin' });
    // 核心资源整批成功后才能启用新版。部分静态站点会排除 Markdown 说明。
    await cache.addAll(REQUIRED.map(fresh));
    await cache.add(fresh(ART_NOTES)).catch(() => {});
    // 整批资源已就绪，已打开的游戏不强制刷新，下一次导航即可使用新版。
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('Authorization') || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 目录入口与带分享参数的地址复用同一份页面，查询参数不写入缓存。
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  url.search = '';
  url.hash = '';
  if (!STATIC_URLS.has(url.href)) return;

  event.respondWith((async () => {
    const cached = await caches.match(url.href, { cacheName:CACHE_NAME });
    if (!cached) return fetch(request);
    // 静态托管可能把 index.html 重定向到目录，导航时只交付最终正文。
    if (cached.redirected && request.mode === 'navigate') {
      return new Response(cached.body, { headers:cached.headers, status:cached.status });
    }
    return cached;
  })());
});
