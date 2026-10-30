/* ExatasLab PWA — atualização por Git sem manter módulos JS obsoletos no cache. */
const CACHE_NAME="exataslab-pwa-v15-contas-experimentais";
const FILES=["./","./index.html","./manifest.webmanifest","./icons/icon.svg","./account-client.mjs","./account-ui.mjs","./reading-evolution.js","./pedagogia-graficos.js","./curriculo-complementar.js","./desafios-4.js","./jornadas-literarias-4.js","./integracao-4.js","./navegacao-4.js","./estudo-4.js","./sabedoria-4.js"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("exataslab-")&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
  const url=new URL(request.url);
  // Dados privados de contas devem SEMPRE ir à rede. Nunca salvar sessões,
  // respostas de API ou snapshots de alunos no Cache Storage compartilhado.
  if(url.pathname==='/api'||url.pathname.startsWith('/api/'))return;
  // HTML e scripts: conferir a rede primeiro evita exibir uma versão antiga após git pull.
  const updateFirst=request.mode==="navigate"||/\.(?:m?js|css|webmanifest)$/i.test(url.pathname);
  if(updateFirst){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request);
        if(response.ok){const copy=response.clone();await caches.open(CACHE_NAME).then(cache=>cache.put(request.mode==="navigate"?"./index.html":request,copy));}
        return response;
      }catch{return await caches.match(request.mode==="navigate"?"./index.html":request)||Response.error();}
    })());
    return;
  }
  event.respondWith((async()=>{
    const cached=await caches.match(request);if(cached)return cached;
    const response=await fetch(request);
    if(response.ok){const copy=response.clone();await caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
    return response;
  })());
});
