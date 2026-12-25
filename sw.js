/* You & Yo: keeps the game on the phone so it opens with no signal. */
const CACHE='you-and-yo-c11c3fb473';
const SHELL=["./", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "fonts/fraunces-normal.woff2", "fonts/fraunces-italic.woff2", "fonts/instrument-sans-normal.woff2", "fonts/instrument-sans-italic.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
/* the first releases could not refresh themselves: a page still showing one of them is reloaded once, into this version */
const OLD=['you-and-yo-f7a1d666f1','you-and-yo-6f4cbb520f','you-and-yo-45a6f9608b'];
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys(),stale=ks.some(k=>OLD.indexOf(k)>=0);
  await Promise.all(ks.filter(k=>k.startsWith('you-and-yo-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
  if(!stale)return;
  /* started but not waited for: the reload is answered by this worker, and it answers nothing until this step has finished */
  try{
    const ws=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    ws.forEach(w=>{try{const u=new URL(w.url);u.hash='';w.navigate(u.href).catch(()=>{});}catch(_){}});
  }catch(_){}
})());});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    /* the app page itself: open at once from the saved copy, and fetch a newer one in the background for next time */
    const shell=/[/](index[.]html)?$/.test(u.pathname);
    const plain=res=>res&&res.redirected?new Response(res.body,{status:res.status,statusText:res.statusText,headers:res.headers}):res;
    const fresh=fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(res=>{
      if(shell&&res&&res.ok)return caches.open(CACHE).then(c=>c.put('./',plain(res.clone()))).then(()=>plain(res));
      return plain(res);});
    e.waitUntil(fresh.then(()=>{},()=>{}));
    e.respondWith(shell?caches.match('./').then(hit=>hit||fresh):fresh.catch(()=>caches.match(r)));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{});}return res;})));
});
