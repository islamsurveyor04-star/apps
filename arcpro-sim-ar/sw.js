const VER='5578fe4b';const SHELL='shell-auto-20261216-idx1';const AUD='audio-'+VER;
const SHELL_FILES=["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "app.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=SHELL&&k!=AUD).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;const u=new URL(r.url);if(u.origin!=location.origin)return;
 e.respondWith((async()=>{
  if(r.mode==='navigate'){try{const fresh=await fetch(r);if(fresh.ok){const c=await caches.open(SHELL);await c.put('./',fresh.clone());return fresh}}catch(err){}return (await caches.match('./'))||(await caches.match('index.html'))||Response.error()}
  const m=await caches.match(r.url,{ignoreSearch:true});
  if(m){
   const rg=r.headers.get('range');
   if(rg&&u.pathname.indexOf('/audio/')>=0){
    const b=await m.clone().blob();const mm=/bytes=(\d*)-(\d*)/.exec(rg);let a=mm&&mm[1]?+mm[1]:0,z=mm&&mm[2]?+mm[2]:b.size-1;if(z>=b.size)z=b.size-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
   }
   return m;
  }
  try{const res=await fetch(r);if(res.ok&&res.status==200&&u.pathname.indexOf('/audio/')>=0){const cp=res.clone();caches.open(AUD).then(c=>c.put(r.url,cp))}return res}
  catch(err){if(r.mode=='navigate')return (await caches.match('index.html'))||Response.error();return Response.error()}
 })())});
