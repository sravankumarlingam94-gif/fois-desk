const CACHE='rakes-desk-shell-9';
const SHELL=['./','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','vendor/supabase.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE&&n!=='fois-pages';}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
/* same-origin files: answer at once from the device, refresh the copy in the background */
self.addEventListener('fetch',function(e){
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){
      const net=fetch(e.request).then(function(r){if(r.ok){c.put(e.request,r.clone());}return r;});
      if(hit){e.waitUntil(net.catch(function(){}));return hit;}
      return net.catch(function(){return c.match('./');});
    });
  }));
});
/* an alert sent by the server: shown even when the app is closed */
self.addEventListener('push',function(e){
  let d={}; try{ d=e.data?e.data.json():{}; }catch(x){ d={body:e.data?e.data.text():''}; }
  e.waitUntil(self.registration.showNotification(d.title||'Coal Desk',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'coal',renotify:true,vibrate:[120,60,120],data:{url:d.url||'./'}}));
});
/* tapping an alert opens the right page, reusing an open window when there is one */
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(const w of list){ if('focus' in w){ w.navigate(url).catch(function(){}); return w.focus(); } }
    return self.clients.openWindow(url);
  }));
});
