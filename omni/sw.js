'use strict';
// One fixed, versioned application shell. Never cache user inputs or other URLs.
const entry = self.registration.scope;
const index = entry + 'index.html';
// Several Pages projects can share a hostname. Restrict upgrades to this registration.
const prefix = 'omni-vault-shell:' + encodeURIComponent(entry) + ':';
const key = prefix + '6edb494dcecfb7a941c0';
const integrity = 'sha256-bttJTc7Pt6lBwPots2KLgQNpH7yWF8+3yEpnlPCxcTQ=';
self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const reply=await fetch(entry,{integrity,cache:'no-store',credentials:'omit',redirect:'error'});
    if(!reply.ok||!reply.headers.get('Content-Type')?.startsWith('text/html'))throw Error('Invalid application shell');
    const cache=await caches.open(key);
    await cache.put(entry,reply);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys()){
      if(k.startsWith(prefix)&&k!==key)await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const {method,url,mode}=event.request;
  if(method==='GET' && mode==='navigate' && (url===entry || (entry.startsWith('https:') && url===index))){
    event.respondWith((async()=>{
      const cache=await caches.open(key);
      const hit=await cache.match(entry);
      if(hit)return hit;
      const fresh=await fetch(entry,{integrity,cache:'no-store',credentials:'omit',redirect:'error'});
      if(fresh.ok)await cache.put(entry,fresh.clone());
      return fresh;
    })());
  }
});
