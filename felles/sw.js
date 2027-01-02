// Felles service worker: hent fra nett når det går (maks 3 s), ellers fra lageret.
// Hver app setter APP og FILER før den laster denne.
const B=typeof BASE==="string"?BASE:"../";
const C="jakt-"+APP,ALLE=["./","index.html",...FILER,...["mal.css","sky.js","vapen.js","hjem.js","ammo.js"].map(f=>B+"felles/"+f)];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(ALLE.map(f=>c.add(new Request(f,{cache:"reload"}))))))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const q=e.request;
 if(q.method!="GET"||new URL(q.url).origin!==location.origin)return;
 const net=fetch(q,{cache:"no-cache"}).then(async r=>{if(r.ok)await(await caches.open(C)).put(q,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const hit=await(await caches.open(C)).match(q,{ignoreSearch:true});if(!hit)return net;
  return Promise.race([net.then(r=>r.ok?r:hit,()=>hit),new Promise(f=>setTimeout(f,3000,hit))])})())});
