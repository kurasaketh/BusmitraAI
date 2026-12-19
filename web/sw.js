const CACHE='busmitra-static-8';
const assets=['/','/assets/app.js','/assets/guide.js','/assets/playback.js','/api/places','/assets/updates.js','/assets/voice.js','/assets/style.css','/assets/station.svg','/assets/places.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('busmitra-static-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  let u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!assets.includes(u.pathname))return;
  e.respondWith(caches.match(u.pathname).then(r=>r||fetch(e.request)));
});
