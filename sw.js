const C='ladicka-v6',CORE=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
const FONT='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Shrikhand&display=swap';
/* písmo (latin + latin-ext kvôli č, ľ, ť) sa uloží hneď pri inštalácii, aby appka mala písma aj pri prvom offline spustení */
const fonts=c=>fetch(FONT).then(r=>r.ok&&r.clone().text().then(t=>{
  const u=new Set([...t.matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m=>m[1]));
  return Promise.all([c.put(FONT,r),...[...u].map(x=>c.add(x))]);
})).catch(()=>{});
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).then(()=>fonts(c))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const put=res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res};
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(put)));
});
