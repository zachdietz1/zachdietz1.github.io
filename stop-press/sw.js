// Newest version when online, saved copy when offline or slow.
const C='stop-press-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    return e.respondWith(caches.open(C).then(async c=>await c.match(q)||fetch(q).then(r=>{c.put(q,r.clone());return r})));
  if(q.mode==='navigate')
    return e.respondWith(caches.open(C).then(async c=>{
      const net=fetch('./',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;c.put('./',r.clone());return r});
      const slow=new Promise(r=>setTimeout(r,3000)).then(()=>c.match('./')).then(r=>r||net);
      return Promise.race([net,slow]).catch(()=>c.match('./'))}));
  if(u.origin===location.origin&&!u.search)
    e.respondWith(fetch(q).catch(()=>caches.match(q)));
});
