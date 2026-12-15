const CACHE='block-puzzle-shape-v12';
const CORE=['./','./index.html','./game-i18n.js','./messages.js','./favicon.png','./apple-touch-icon.png','./og.png','./manifest.webmanifest'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET') return;
 const url=new URL(req.url);
 if(url.origin!==location.origin) return;
 // Always revalidate the app shell so GitHub Pages updates are not hidden by an old cache.
 if(req.mode==='navigate' || url.pathname.endsWith('/sw.js') || url.pathname.endsWith('/index.html') || url.pathname==='/' ) {
  event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
   if(res.ok) { const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)); }
   return res;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match('./index.html'))));
  return;
 }
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
  if(res.ok && (req.destination==='script'||req.destination==='style'||req.destination==='image')) {
   const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
  }
  return res;
 }).catch(()=>caches.match('./index.html'))));
});
