const V='oq-shell-v10',M='oq-media';
const SHELL=['./','index.html','data.json','manifest.webmanifest','amiri.ttf','icon-192.png','icon-512.png'];
async function nf(req){try{const x=await fetch(req);if(x.ok||x.status===206||x.status===304)return x;throw x}catch(e){const u=new URL(req.url),m=/^(.*)\.(pages\.dev|surge\.sh)$/.exec(u.hostname);if(!m)throw e;const a=u.protocol+'//'+m[1]+'.'+(m[2]==='pages.dev'?'surge.sh':'pages.dev')+u.pathname+u.search,rg=req.headers.get('range');return fetch(a,rg?{headers:{Range:rg}}:{})}}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(SHELL);
 try{const d=await (await fetch('data.json')).json();const m=await caches.open(M);const u=Object.values(d.v||{}).map(f=>'v/'+f).concat(Object.values(d.dv||{}).map(f=>'v/'+f));
  await Promise.all(u.map(x=>m.add(x).catch(()=>{})))}catch(_){}
 self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==M)await caches.delete(k);await self.clients.claim()})())});
async function media(req){const url=new URL(req.url);const c=await caches.open(M);const hit=await c.match(url.href);
 const rg=req.headers.get('range');
 if(hit){if(!rg)return hit;const b=await hit.blob(),m=/bytes=(\d*)-(\d*)/.exec(rg);let s=+m[1]||0,e=m[2]?+m[2]:b.size-1;e=Math.min(e,b.size-1);
  return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${e}/${b.size}`,'Content-Length':e-s+1,'Accept-Ranges':'bytes'}})}
 if(rg){fetch(url.href).then(r=>r.ok&&c.put(url.href,r)).catch(()=>{});return nf(req)}
 const r=await nf(req);if(r.ok)c.put(url.href,r.clone());return r}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\/(a|m|v)\/[^/]+$/.test(u.pathname)){e.respondWith(media(r).catch(()=>new Response('',{status:504})));return}
 e.respondWith((async()=>{const c=await caches.open(V);const hit=await c.match(r,{ignoreSearch:true});
  const net=nf(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>null);return hit||await net||new Response('offline',{status:504})})())});
