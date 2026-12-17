var CACHE='cloud-player-202612171415';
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
  /* 版本檔永遠走網路，自動更新才查得到新版 */
  if(url.pathname.endsWith('/version.txt'))return;
  /* 先給快取馬上打開，背景再更新快取，開啟不卡網路 */
  event.respondWith(
    caches.match(event.request,{ignoreSearch:true}).then(function(cached){
      var network=fetch(event.request).then(function(resp){
        if(resp&&resp.ok){
          var copy=resp.clone();
          caches.open(CACHE).then(function(c){c.put(event.request,copy);});
        }
        return resp;
      }).catch(function(){return cached;});
      return cached||network;
    })
  );
});
