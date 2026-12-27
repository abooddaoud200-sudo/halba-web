import http from 'node:http'
import fs from 'node:fs/promises'
const base='https://halba-quiz-arena.miniaturering16.chatgpt.site'
const cookie='__Host-halba-terms=v1'
const files='gate.html index.html portal.js questions.js extra.js fandom.js arabic-series.js harder.js tawjihi.js expansion.js semesters.js jordan.js palestine.js stories.js rounds.js judge.js flags.js game.js online.js style.css'.split(' ')
const cache=new Map()
async function get(name){
 if(!files.includes(name))throw Error('unknown asset')
 if(cache.has(name))return cache.get(name)
 let data=await fs.readFile('assets/'+name).catch(()=>null)
 if(!data){
 const r=await fetch(base+'/'+name,{headers:name==='index.html'?{cookie}:{},redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error(name+' '+r.status)
 data=Buffer.from(await r.arrayBuffer())
 if(!name.endsWith('.html')&&data.toString('utf8',0,100).trim().startsWith('<'))throw Error('invalid asset')
 }
 cache.set(name,data);return data
}
if(process.argv.includes('--build')){
 await fs.mkdir('assets',{recursive:true})
 for(const name of files){try{await fs.writeFile('assets/'+name,await get(name))}catch(e){console.warn(name,e.message)}}
 console.log('Cached',cache.size,'assets')
}else http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),p=url.pathname
 const go=()=>{res.writeHead(303,{location:base+p+url.search});res.end()}
 try{
 const ok=(req.headers.cookie||'').split(';').some(x=>x.trim()===cookie)
 res.setHeader('Cache-Control','no-store')
 if(p==='/google8c84375cf218c2a4.html'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('google-site-verification: google8c84375cf218c2a4.html')}
 if(p==='/BingSiteAuth.xml'){res.setHeader('Content-Type','application/xml; charset=utf-8');return res.end("<?xml version=\"1.0\"?>\n<users>\n\t<user>63E603C8025D4C7814DBEEFB751CD868</user>\n</users>")}
 if(p==='/health')return res.end('ok')
 if(p==='/accept'&&req.method==='POST'&&req.headers['x-halba-terms']==='v1'){
 res.writeHead(204,{'Set-Cookie':cookie+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000'});return res.end()
 }
 if(p.startsWith('/reviews')||p==='/api/reviews')return go()
 if(p==='/api/feedback'||p.startsWith('/api/rooms')){
 if(!ok){res.writeHead(403);return res.end()}
 const headers={cookie};for(const h of ['content-type','x-halba-token'])if(req.headers[h])headers[h]=req.headers[h]
 let size=0,parts=[];for await(const part of req){size+=part.length;if(size>131072){res.writeHead(413);return res.end()}parts.push(part)}
 const r=await fetch(base+p+url.search,{headers,method:req.method,body:req.method==='POST'?Buffer.concat(parts):undefined,redirect:'error',signal:AbortSignal.timeout(20000)})
 res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(Buffer.from(await r.arrayBuffer()))
 }
 const name=p==='/terms'?'gate.html':p==='/'||p==='/index.html'?(ok?'index.html':'gate.html'):p.slice(1)
 if(!files.includes(name)){res.writeHead(404);return res.end()}
 const data=await get(name)
 res.setHeader('Content-Type',(name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8');res.end(data)
 }catch{if(req.method==='GET'&&!p.startsWith('/api/'))return go();res.writeHead(502);res.end('{}')}
}).listen(Number(process.env.PORT)||10000,'0.0.0.0')
