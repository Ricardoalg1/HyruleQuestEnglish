const CACHE='hyrule-wiki-shell-v11-5';
const SHELL=['/wiki/','/wiki/index.html','/wiki/wiki11.css','/wiki/reader11.mjs','/wiki-api11.mjs','/wiki-offline11.mjs','/wiki-gallery11.mjs','/wiki/atlas158.css','/wiki-art158.js','/world-data157.js','/atlas160/map.css','/atlas160/map.js','/atlas160/points.js','/atlas160/leaflet.js','/atlas160/leaflet.css','/icon192.png','/icon512.png'];
const CACHEABLE=new Set(SHELL.map(x=>new URL(x,self.location.origin).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hyrule-wiki-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(e.request.mode==='navigate'&&u.pathname.startsWith('/wiki/')){
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('/wiki/index.html',copy));return r}).catch(()=>caches.match('/wiki/index.html')));return;
 }
 if(!CACHEABLE.has(u.pathname))return;
 e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});