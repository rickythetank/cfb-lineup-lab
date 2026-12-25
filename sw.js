/* You & Yo: keeps the game on the phone so it opens with no signal. */
const CACHE='you-and-yo-6f4cbb520f';
const SHELL=["./", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "fonts/fraunces-normal.woff2", "fonts/fraunces-italic.woff2", "fonts/instrument-sans-normal.woff2", "fonts/instrument-sans-italic.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    /* open at once from the saved copy; fetch a newer one in the background for next time */
    const fresh=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();return caches.open(CACHE).then(c=>c.put('./',copy)).then(()=>res);}return res;});
    e.respondWith(caches.match('./').then(hit=>{if(hit){e.waitUntil(fresh.catch(()=>{}));return hit;}return fresh;}));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)));}return res;})));
});
