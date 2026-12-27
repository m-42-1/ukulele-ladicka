const C='ladicka-v11',CORE=['./','index.html','manifest.json','ikona2-180.png','ikona2-192.png','ikona2-512.png'];
/* cache:'reload' – pri novej verzii ber súbory zo servera, nie zo starej vyrovnávacej pamäte prehliadača */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const put=res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res};
  const saved=caches.match(e.request);
  if(e.request.mode!=='navigate'){e.respondWith(saved.then(r=>r||fetch(e.request).then(put)));return}
  /* stránka: najnovšia zo siete, ale pri slabom signáli nečakaj viac než 2,5 s a otvor uloženú */
  const net=fetch(e.request,{cache:'no-cache'}).then(put);e.waitUntil(net.catch(()=>{}));
  e.respondWith(saved.then(r=>r||caches.match('index.html')).then(old=>!old?net:Promise.race([net.then(r=>r.ok||r.type==='opaqueredirect'?r:old,()=>old),new Promise(ok=>setTimeout(ok,2500,old))])));
});
