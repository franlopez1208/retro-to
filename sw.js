// Offline cache. Change VERSION whenever any file changes.
const VERSION='retro-tour-v1';
const FILES=['./','./index.html','./style.css','./util.js','./courses.js','./audio.js','./art.js','./world.js','./golf.js','./career.js','./ui.js','./main.js','./manifest.webmanifest','./font-title.woff2','./font-body.woff2','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('retro-tour-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?c.match('./index.html'):Response.error()))))});
