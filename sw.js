const prefix='cue-'+self.registration.scope+'-'
const version=prefix+'a23983e9cecb98bb'
const assets=['./','index.html','share.html','app.js','style.css','icons.svg','logo.svg','app.webmanifest','cue-180.png','cue-192.png','cue-512.png']
const urls=assets.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))
))
// Let the browser retire existing sessions before adopting a new shell.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 if(!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  return (await cache.match(url.href))||fetch(req)
 })())
})
self.addEventListener('message',event=>{
 if(event.data!=='CHECK_CACHE')return
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  const complete=(await Promise.all(urls.map(url=>cache.match(url)))).every(Boolean)
  event.ports[0]?.postMessage({complete})
 })())
})
