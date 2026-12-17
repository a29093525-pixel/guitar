var CACHE='cloud-player-202612171200';
self.addEventListener('install',function(event){self.skipWaiting();});
self.addEventListener('activate',function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){return k!==CACHE;})
        .map(function(k){return caches.delete(k);}));
    }).then(function(){return self.clients.claim();})
  );
});
self.addEventListener('fetch',function(event){
  if(event.request.method!=='GET')return;
  var url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith(
    fetch(event.request,{cache:'no-store'}).then(function(resp){
      if(resp&&resp.ok){
        var copy=resp.clone();
        caches.open(CACHE).then(function(c){c.put(event.request,copy);});
      }
      return resp;
    }).catch(function(){return caches.match(event.request);})
  );
});
