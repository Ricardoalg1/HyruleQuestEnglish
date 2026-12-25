const CACHE='hyrule-chronicle-v1073';
const CORE=["/curso49.js","/aula49.js","/aula49.css","/mercado-hyrule-10.36.49.zip","/atlas160/map.js","/atlas160/map.css","/atlas160/points.js","/atlas160/leaflet.js","/atlas160/leaflet.css","/atlas160/glossary.js","/atlas160/tiles-license.txt","/atlas160/celer-license.txt","/atlas160/leaflet-license.txt",'/expansion166.js','/caravana167.js','/caravana167.zip','/relevo168.js','/relevo168.zip','/feria166.js','/laboratorio166.zip','/academy-sync165.js','/campaign164.js','/laboratorio164.zip','/academy163-data.js','/laboratorio163.zip','/academy159.js','/laboratorio159.zip','/academy159.css','/wiki-art158.js','/wiki/atlas158.css','/world157.js','/world-data157.js','/world157.css','/corpus128.js','/enhancements120.js','/bank106.js','/','/index.html','/style95.css','/app129.js','/navigation128.js','/interface117.js','/reader133.js','/offline133.js','/wiki-api11.mjs','/wiki-offline11.mjs','/wiki-gallery11.mjs','/wiki/','/wiki/index.html','/wiki/wiki11.css','/wiki/reader11.mjs','/personal-library137.mjs','/personal-library137.css','/music-player138.mjs','/music-player138.css','/fairy-particles139.mjs','/fairy-particles139.css','/hyrule-themes140.css','/hyrule-ui141.css','/hyrule-polish142.css','/background-media153.css','/background-media153.js','/opacity-controls155.css','/source-viewer151.css','/source-viewer151.js','/voice-worker121.mjs','/manifest.webmanifest','/version-history141.js','/settings-icons141.js','/vendor112/three.module.js'];

// Reuse the browser's immutable catalog chunks on first install. Audio packs
// and the full dictionary remain opt-in downloads.
const STUDY=[
  '/catalog95.js','/catalog107-init.js','/catalog107.js','/catalog109.js','/media-loader96.js',
  ...Array.from({length:28},(_,i)=>'/catalog107-'+String(i).padStart(2,'0')+'.js'),
  ...Array.from({length:12},(_,i)=>'/media96-'+String(i).padStart(2,'0')+'.js'),
  '/aliases107.js','/audio107-index.js','/audio109-index.js',
  '/enhancements108.css','/glossary109.css','/journey110.css','/reader111.css','/offline133.css',
  '/hyrule-parallax.css','/platform104.js','/adventure118.js','/voice107.js','/journey111.js',
  '/route-auto118.js','/double118.js','/guide124.js','/scene112.js','/hyrule-parallax.js'
];
self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>Promise.allSettled([
        ...CORE.map(url=>cache.add(new Request(url,{cache:'reload'}))),
        ...STUDY.map(url=>cache.add(new Request(url,{cache:'force-cache'})))
      ]))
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
          // Installation/offline downloads save the unversioned asset names.
          // The page's cache-busting query must still resolve those files offline.
          if(/\.(?:js|mjs|css)$/.test(url.pathname)){
            const core=await caches.match(url.origin+url.pathname);
            if(core)return core;
          }
          if(url.pathname==='/wiki/'||url.pathname==='/wiki/index.html')return caches.match('/wiki/index.html');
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

/* Real daily-reminder hooks. Periodic background sync runs only in compatible
 * browsers and does not provide an exact scheduled wakeup time. */
const REMINDER_CACHE141='hyrule-reminder-config141';
const REMINDER_STATE141='/__hyrule-reminder141';
const REMINDER_LAST141='/__hyrule-reminder-last141';
async function readReminder141(){
 const c=await caches.open(REMINDER_CACHE141),r=await c.match(REMINDER_STATE141);
 return r?await r.json():null;
}
self.addEventListener('message',event=>{
 if(event.data?.type!=='CONFIG')return;
 const {enabled,time,word}=event.data;
 const safeTime=/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time))?time:'19:00';
 const safeWord={english:String(word?.english||'adventure').slice(0,100),
  spanish:String(word?.spanish||'aventura').slice(0,150)};
 event.waitUntil(caches.open(REMINDER_CACHE141).then(c=>c.put(
  REMINDER_STATE141,
  new Response(JSON.stringify({enabled:enabled===true,time:safeTime,word:safeWord}),
   {headers:{'Content-Type':'application/json'}})
 )));
});
self.addEventListener('periodicsync',event=>{
 if(event.tag!=='hyrule-daily')return;
 event.waitUntil((async()=>{
  const cfg=await readReminder141();
  if(!cfg?.enabled)return;
  const d=new Date(),time=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  if(time<cfg.time)return;
  const today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const c=await caches.open(REMINDER_CACHE141),last=await c.match(REMINDER_LAST141);
  if(last&&(await last.text())===today)return;
  await self.registration.showNotification('Hyrule · palabra del día',{
   body:cfg.word.english+' — '+cfg.word.spanish,
   icon:'/icon192.png',badge:'/icon192.png',
   tag:'hyrule-'+today,renotify:false,data:{url:'/?reminder=daily'}
  });
  await c.put(REMINDER_LAST141,new Response(today));
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification?.data?.url||'/',self.location.origin).href;
 event.waitUntil((async()=>{
  const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=list.find(client=>new URL(client.url).origin===self.location.origin);
  if(existing){
   await existing.focus();
   if(typeof existing.navigate==='function')await existing.navigate(target);
  }else await self.clients.openWindow(target);
 })());
});
