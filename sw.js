const root=self.registration.scope
let catalog
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil(self.clients.claim())
async function route(req,u){
 const files=await (catalog??=fetch(new URL('catalog.json',root)).then(r=>r.json()))
 let p=decodeURIComponent(u.pathname).replace(/^\//,'').replace(/^matterport\/(view\/)?/,'').replaceAll('~','_')||'index.html'
 if(p==='images/favicons/favicon.ico')p='favicon.ico'
 const q=u.searchParams
 if(p==='api/mp/models/graph'){
 let op=q.get('operationName')
 if(req.method==='POST')op=(await req.json()).operationName
 p+='_'+op+'.json'
 if(!files[p])return Response.json({data:'empty'})
 }
 if(p.startsWith('locale/messages/strings_')&&!files[p])p='locale/strings.json'
 if(q.has('crop')){
 const alt=p+(q.has('width')?'width='+q.get('width')+'_':'')+'crop='+q.get('crop')+'.jpg'
 if(files[alt])p=alt
 }
 const item=Object.hasOwn(files,p)&&files[p]
 if(!item)return new Response(null,{status:404})
 const headers={'Content-Type':item[1],'X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self' data: blob: 'unsafe-inline' 'unsafe-eval'; object-src 'none'; base-uri 'self'; form-action 'none'"}
 const response=await fetch(new URL(item[0],root),{credentials:'omit'})
 return new Response(response.body,{status:response.status,headers})
}
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(u.href===root||u.href===root+'catalog.json'||u.href===root+'sw.js')return
 e.respondWith(route(e.request,u))
}
