import http from 'node:http'
import fs from 'node:fs/promises'
const base='https://halba-quiz-arena.miniaturering16.chatgpt.site'
const cookie='__Host-halba-terms=v1'
const files='gate.html index.html portal.js questions.js extra.js fandom.js arabic-series.js harder.js tawjihi.js expansion.js semesters.js jordan.js palestine.js stories.js rounds.js judge.js flags.js game.js online.js style.css'.split(' ')
const site='https://halba-game.onrender.com'
const title='حلبة | Halba Game – تحدي المعلومات'
const ar='حلبة لعبة أسئلة عربية من تطوير عبدالله داود. تنافسوا بفريقين على جهاز واحد أو أونلاين، واختاروا ٨ فئات لتلعبوا ٤٨ سؤالًا.'
const en='Halba Game is an Arabic trivia game by Abdullah Daoud. Two teams play online or share one device, choosing eight categories for a 48-question match.'
const game={'@context':'https://schema.org','@type':'VideoGame',name:'حلبة',alternateName:['Halba Game','Halba'],url:site+'/',author:{'@type':'Person',name:'Abdullah Daoud',alternateName:'عبدالله داود'},inLanguage:'ar',genre:'Trivia',gamePlatform:'Web browser',description:ar}
const head=(path,label,desc)=>'<title>'+label+'</title><link rel="canonical" href="'+site+path+'"><meta name="description" content="'+desc+'"><meta name="author" content="Abdullah Daoud"><meta property="og:title" content="'+label+'"><meta property="og:description" content="'+desc+'"><meta property="og:url" content="'+site+path+'"><meta property="og:type" content="website"><script type="application/ld+json">'+JSON.stringify(game)+'</script>'
const about='<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+head('/about','عن حلبة | About Halba Game',ar)+'<style>body{margin:0;background:#101624;color:#eef3ff;font:18px/1.8 system-ui}main{max-width:680px;margin:auto;padding:5vw}h1,h2,a{color:#c6f56d}section{margin-top:2em;border-top:1px solid #425064}nav{display:flex;gap:2em;flex-wrap:wrap}</style></head><body><main><h1>حلبة · تحدي المعلومات</h1><p>'+ar+'</p><nav><a href="/">العب حلبة</a><a href="/terms">شروط اللعب والخصوصية</a></nav><h2>كيف تلعبون؟</h2><p>اختاروا من أكثر من ٤٤٠ فئة، من تاريخ الأردن وتراث فلسطين إلى الرياضة والأنمي. لكل فئة ستة أسئلة بقيم ٢٠٠ و٤٠٠ و٦٠٠ نقطة. اختاروا قيمة السؤال وتناقشوا قبل انتهاء الوقت. يفوز الفريق صاحب أعلى مجموع.</p><p>خلّوا أحدكم يقدّم المسابقة أو اختاروا المضيف الآلي. وإذا اتفقتوا على تحديات للخاسر، بتختار العجلة واحدًا منها في النهاية. المشاركة اختيارية.</p><section lang="en" dir="ltr"><h2>How to play Halba Game</h2><p>'+en+'</p><p>Pick from over 440 topics, including Jordanian history, Palestinian heritage, sports and anime. Each category has six questions worth 200, 400 or 600 points. Discuss your answer before time runs out. The team with the most points wins.</p><p>Choose a human or automated host. For an optional final twist, agree on dares before the match and spin the wheel at the end.</p><a href="/">Play Halba in Arabic</a></section></main></body></html>'
const publicPages=new Map([
 ['/about',['text/html',about]],
 ['/robots.txt',['text/plain','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /accept\n\nSitemap: '+site+'/sitemap.xml\n']],
 ['/sitemap.xml',['application/xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/about','/terms'].map(path=>'<url><loc>'+site+path+'</loc></url>').join('')+'</urlset>']]
])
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
 if(publicPages.has(p)){
 const [type,body]=publicPages.get(p)
 res.setHeader('Content-Type',type+'; charset=utf-8');return res.end(body)
 }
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
 let data=await get(name)
 if(p==='/'||p==='/index.html'){
 let html=data.toString().replace(/<title[^>]*>[^<]*<\/title>/i,'').replace(/<meta[^>]+name=["'](?:description|robots)["'][^>]*>/gi,'').replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace(/<\/head>/i,()=>head('/',title,ar)+'</head>')
 if(!ok)html=html.replace(/<\/h1>/i,'</h1><p dir="rtl">'+ar+' <a style="color:inherit;text-decoration:underline" href="/about">عن حلبة · About Halba Game</a></p>')
 data=Buffer.from(html)
 }
 res.setHeader('Content-Type',(name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8');res.end(data)
 }catch{if(req.method==='GET'&&!p.startsWith('/api/'))return go();res.writeHead(502);res.end('{}')}
}).listen(Number(process.env.PORT)||10000,'0.0.0.0')
