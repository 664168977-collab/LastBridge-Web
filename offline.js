const shell='bridge-shell-48-1';
const root=self.registration.scope;
const core=['./','engine-48.js','index.audio.worklet.js','index.audio.position.worklet.js','cover.webp','app.webmanifest','index.icon.png','index.apple-touch-icon.png'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell);
 await cache.addAll(core.map(x=>new Request(x,{cache:'force-cache'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';
 if(!core.includes(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(shell);
  const found=await cache.match(url.href);
  if(found&&url.href!==root)return found;
  const net=fetch(req).then(r=>{
   if(r.ok)cache.put(url.href,r.clone()).catch(()=>{});
   return r.ok?r:(found||r);
  }).catch(err=>{if(found)return found;throw err});
  if(!found)return net;
  return Promise.race([net,new Promise(r=>setTimeout(()=>r(found),800))]);
 })());
});
