// Permite abrir la aplicación sin internet después de la primera visita
const CACHE='acopio-v2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // primero la red (para recibir actualizaciones); si tarda o falla, la copia guardada
  const red=fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(r,res.clone())}return res});
  const copia=()=>caches.match(r,{ignoreSearch:true});
  e.respondWith(Promise.race([red,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>(await copia())||red));
});
