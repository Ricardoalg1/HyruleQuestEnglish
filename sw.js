const CACHE='hyrule-chronicle-v1041';
const CORE=['/','/index.html','/style95.css','/app129.js','/navigation128.js','/interface117.js','/reader133.js','/offline133.js','/wiki-api11.mjs','/wiki-offline11.mjs','/wiki-gallery11.mjs','/wiki/','/wiki/index.html','/wiki/wiki11.css','/wiki/reader11.mjs','/personal-library137.mjs','/personal-library137.css','/music-player138.mjs','/music-player138.css','/fairy-particles139.mjs','/fairy-particles139.css','/hyrule-themes140.css','/vendor112/three.module.js'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>Promise.allSettled(CORE.map(url=>cache.add(new Request(url,{cache:'reload'})))))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith('hyrule-chronicle-v10')&&k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

function isCritical(url){
  return url.origin===self.location.origin && (
    url.pathname==='/' ||
    url.pathname==='/index.html' ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.mjs') ||
    url.pathname.endsWith('.css') ||
    url.pathname.startsWith('/wiki/')
  );
}

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;

  if(isCritical(url)){
    event.respondWith(
      fetch(event.request,{cache:'no-store'})
        .then(response=>{
          if(response.ok){
            const copy=response.clone();
            caches.open(CACHE).then(cache=>cache.put(event.request,copy));
          }
          return response;
        })
        .catch(async()=>{
          const hit=await caches.match(event.request);
          if(hit)return hit;
          if(event.request.mode==='navigate')return caches.match('/index.html');
          throw new Error('Offline resource unavailable');
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(hit=>hit||fetch(event.request))
  );
});
