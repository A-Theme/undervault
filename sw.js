const CACHE='undervault-f20e92490b';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fr/','fr/index.html','fr/manifest.webmanifest','es/','es/index.html','es/manifest.webmanifest','uk/','uk/index.html','uk/manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
const ART_C='undervault-art',ART_O="https://art.playundervault.com"||location.origin;
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==ART_C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  /* a picture of the art engine: kept in its own cache, by its exact address (the ?v= hash), across updates; the page's
     Download all art (src/art.js) fills the same cache and prunes what a new version no longer names */
  if(u.origin===ART_O&&u.pathname.startsWith('/art/')&&!u.pathname.endsWith('/list.json')){
    e.respondWith(caches.open(ART_C).then(c=>c.match(r.url).then(hit=>hit||fetch(r.url,{mode:'cors',credentials:'omit'}).catch(()=>fetch(r.url,{mode:'cors',credentials:'omit',cache:'reload'})).then(res=>{if(res.ok)c.put(r.url,res.clone());return res;}))));return;}
  const fonts=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!fonts)return;
  if(!fonts&&(u.pathname==='/record'||u.pathname.startsWith('/record/')))return;
  if(r.headers.has('range')||/\.(mp4|webm|mp3|m4a)$/.test(u.pathname))return;   /* a film is asked for in pieces: the browser and the server do that themselves (Safari plays no other), and it is not kept with the game */
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:!fonts}).then(hit=>{
    const net=(fonts?fetch(r):fetch(r.url,{cache:'no-cache',credentials:'same-origin'})).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;}).catch(()=>hit);
    return hit||net;
  })));
});
