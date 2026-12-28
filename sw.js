// İnternet yoksa defter son indirilen haliyle açılır.
const AD='parfum-5',DOSYA=['./','kayit.js','yedek.js','parfumler.json','siseler.json','katalog.json','emre.json','manifest.json','simge-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('parfum-')&&k!==AD).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
