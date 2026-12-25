// guarda o jogo para funcionar sem internet; a rede tem prioridade para receber atualizações
const CACHE='fronteira-v9';
const ARQ=['./','index.html','estilo.css','manifest.json','icone-192.png','icone-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
 ...['base','faccoes','recursos','cena','etapa2','etapa3','etapa4','liga','interface','liga2','mundo','marar','extras','meta','bandos','clima','modos','rede','frota','chefes','perfil','menu','inicio'].map(n=>'js/'+n+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('fronteira-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const copia=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copia));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
