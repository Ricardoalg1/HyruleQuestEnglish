const CACHE='hyrule-wiki-shell-v11-1';
const SHELL=['/wiki/','/wiki/index.html','/wiki/wiki11.css','/wiki/reader11.mjs','/wiki-api11.mjs','/wiki-offline11.mjs','/wiki-gallery11.mjs','/icon192.png','/icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hyrule-wiki-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(u.origin!==location.origin||!u.pathname.startsWith('/wiki/'))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('/wiki/index.html',copy));return r}).catch(()=>caches.match('/wiki/index.html')));return}
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r})));
});