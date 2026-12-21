const CACHE='ism-young-shell-v25';
const SHELL=['./student-navigation.css','./student-navigation.js','./learning-missions.css','./learning-missions.js','./home-cover.css','./home-actions.css?v=1','./home-actions.css','./sala-de-aula.html','./classroom.css','./classroom.js','./classroom-model.js','./caderno-do-aluno.html','./student-notebook.js','./classroom-source-route.js','./classroom-data.js','./classroom-entry.js','./audio-player.js','./install.html','./content.js','./advanced.js','./grammar.js','./app.js','./games.js','./level-pages.js?v=2','./premium-content.js','./expansion-content.js','./expansion-integrate.js','./elementary-content.js','./more-games.js','./learning-games.js','./practice-content.js','./video-content.js','./premium.js','./quality-content.js','./adaptive-games.js','./learning-upgrade.js','./quality-ui.js','./practice-upgrade.js','./videos.js','./institutional-state.js','./motion.js','./student-progress.js','./','./index.html','./basic.html','./elementary.html','./pre-intermediate.html','./intermediate.html','./upper.html','./advanced.html','./manifest.webmanifest','./app-icon-v2.svg','./icon-192-v2.png','./icon-512-v2.png','./icon-maskable-512-v2.png','./apple-touch-icon-v2.png','./style.css','./games.css','./level-pages.css','./premium.css','./learning-games.css','./videos.css','./learning-upgrade.css?v=2','./site-pages.css','./motion.css','./install.js','./favicon.svg','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./assets/theme-school.svg','./assets/theme-science.svg','./assets/theme-nature.svg','./assets/theme-citizenship.svg','./assets/theme-food.svg','./assets/theme-esports.svg'];
SHELL.push('./young-periods.js','./young-account.css','./young-backend-config.js','./young-auth-client.js','./young-account.js');
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ism-young-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname.startsWith('/api/')||/^\/account(?:\.html)?\/?$/.test(url.pathname)||(request.headers&&request.headers.has('authorization')))return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response.ok&&!/(?:^|,)\s*(?:private|no-store)\b/i.test(response.headers.get('cache-control')||'')){try{await (await caches.open(CACHE)).put(request,response.clone())}catch{}}
   return response;
  }catch{
   const cached=await (await caches.open(CACHE)).match(request);
   if(cached)return cached;
   if(request.mode==='navigate')return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Conexão necessária · Young English</title><main style="font-family:system-ui;max-width:560px;margin:auto;padding:24px"><h1>Esta página ainda não está salva</h1><p>Conecte-se à internet e abra esta atividade antes de usá-la offline. Seu progresso salvo neste navegador foi mantido.</p><a href="./index.html">Voltar ao início</a></main></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   return Response.error();
  }
 })());
});
