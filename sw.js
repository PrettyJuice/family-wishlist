// Garde la coquille de l'application pour l'ouvrir vite et sans reseau. Les envies ne sont jamais gardees.
const CACHE="envies-1", COQUILLE=["./","config.js","manifest.webmanifest","fond.jpg","icone-192.png"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(COQUILLE)))});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith("envies-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url),police=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(q.method!=="GET"||!(u.origin===location.origin||police))return;
  const reseau=async()=>{const r=await fetch(q);if(r.ok||r.type==="opaque"){const c=await caches.open(CACHE);await c.put(q,r.clone())}return r};
  // Polices : la copie d'abord. Reste : le reseau d'abord, pour avoir toujours la derniere version.
  e.respondWith(police?caches.match(q).then(r=>r||reseau()):reseau().catch(async()=>await caches.match(q,{ignoreSearch:true})||(q.mode==="navigate"&&await caches.match("./"))||Response.error()))});
