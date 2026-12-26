const prefix='cheji-'+new URL(self.registration.scope).pathname+'-',version=prefix+'8b94eb382d'
const files=['./','./index.html','./icon192.png','./icon512.png','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 const resp=await fetch('./index.html?build='+version.slice(-10),{cache:'reload'})
 if(!resp.ok||!(await resp.clone().text()).includes('name="cheji-build" content="'+version.slice(-10)+'"'))throw Error('Inconsistent build')
 await cache.addAll(files.slice(2).map(f=>new Request(f,{cache:'reload'})))
 await cache.put('./',resp.clone())
 await cache.put('./index.html',resp)
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()})
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 url.search=''
 if(!files.some(f=>new URL(f,self.registration.scope).href===url.href))return
 e.respondWith(caches.open(version).then(async c=>await c.match(url.href)||fetch(e.request)))
})
