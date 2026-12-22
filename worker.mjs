const places=[['Rockingham',-32.276,115.73],['Safety Bay',-32.305,115.723],['Warnbro',-32.333,115.755],['Waikiki',-32.316,115.752],['Cooloongup',-32.294,115.758],['Hillman',-32.284,115.762],['East Rockingham',-32.267,115.772],['Kwinana Town Centre',-32.244,115.815],['Medina',-32.234,115.807],['Orelia',-32.232,115.823],['Calista',-32.25,115.81],['Parmelia',-32.254,115.829],['Bertram',-32.246,115.846],['Wellard',-32.263,115.817],['Leda',-32.26,115.802],['Aubin Grove',-32.168,115.862],['Hammond Park',-32.168,115.846],['Success',-32.145,115.85],['Atwell',-32.144,115.866],['Cockburn Central',-32.124,115.85],['Yangebup',-32.12,115.815],['Beeliar',-32.13,115.808],['Spearwood',-32.104,115.785],['Hamilton Hill',-32.083,115.78],['South Lake',-32.109,115.84],['Bibra Lake',-32.092,115.825],['Jandakot',-32.103,115.87],['North Lake',-32.08,115.837],['Coolbellup',-32.081,115.805],['Kardinya',-32.065,115.816],['Murdoch',-32.067,115.843],['Winthrop',-32.055,115.83],['Leeming',-32.077,115.865],['Bull Creek',-32.055,115.86],['Bateman',-32.052,115.847],['Brentwood',-32.043,115.851],['Booragoon',-32.039,115.834],['Mount Pleasant',-32.03,115.85],['Applecross',-32.016,115.832],['Ardross',-32.024,115.835],['Alfred Cove',-32.033,115.813],['Myaree',-32.04,115.816],['Melville',-32.04,115.803],['Palmyra',-32.046,115.786],['Attadale',-32.024,115.806],['Bicton',-32.027,115.785],['East Fremantle',-32.039,115.767],['Fremantle',-32.055,115.753],['South Fremantle',-32.072,115.76],['White Gum Valley',-32.062,115.778],['Hilton',-32.063,115.793],['Como',-32.003,115.86],['South Perth',-31.984,115.862],['Kensington',-31.99,115.88],['Manning',-32.015,115.866],['Salter Point',-32.023,115.866],['Perth',-31.953,115.86],['West Perth',-31.947,115.84],['East Perth',-31.956,115.876]];
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ').replace(/^mt\.? /,'mount ').replace(/^perth cbd$/,'perth')
const byName=n=>places.find(p=>p[0]===n)
const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Perth',year:'numeric',month:'2-digit',day:'2-digit'})
const today=()=>fmt.format(new Date()),offset=(k,n)=>new Date(Date.parse(k+'T00:00Z')+86400000*n).toISOString().slice(0,10)
const dateText=(k,short=false)=>new Date(k+'T00:00Z').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:short?'short':'long',timeZone:'UTC'})
const number=k=>Math.floor((Date.parse(k)-Date.UTC(2026,0,1))/86400000)+1
function rng(s){let t=1779033703;for(let c of s)t=Math.imul(t^c.charCodeAt(0),3432918353);return()=>{t=(Math.imul(1664525,t)+1013904223)>>>0;return t/4294967296}}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
function target(key,type){
 let a=places.map(p=>p[0])
 const i=number(key)-1
 return shuffle(a,rng('perth3-'+type+'-'+Math.floor(i/a.length)))[(i%a.length+a.length)%a.length]}
const clean=s=>s.trim().replace(/\s+/g,' ')
const playerID=s=>clean(s).toLowerCase()

const roster=['Greg','Kez','Ben','Will','Tash','Trist']
function dailyAnswers(day){
 const first=target(day,'street')
 return [first,...shuffle(places.map(p=>p[0]).filter(n=>n!==first),rng(day+'-extra')).slice(0,2)]
}
function choicesFor(day,i,answer){
 const others=shuffle(places.map(p=>p[0]).filter(n=>n!==answer),rng('ten-'+day+'-'+i)).slice(0,9)
 return [...others,answer].sort()
}

function reply(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}})}
const fail=(error,status=400)=>reply({error},status)
function km(a,b){
 const [,x,y]=byName(a),[,u,v]=byName(b)
 return Math.hypot((x-u)*111,(y-v)*94.4)
}
export default {async fetch(req,env){
 if(new URL(req.url).pathname!='/api/game'||req.method!=='POST')return fail('Unknown route',404)
 if(!env.DB)return fail('Check the DB binding in Cloudflare.',503)
 if(!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('JSON required.',415)
 if(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin)return fail('Use the game website.',403)
 try{
 const db=env.DB,day=today(),answers=dailyAnswers(day),b=await req.json()
 await db.prepare('CREATE TABLE IF NOT EXISTS office_days(day TEXT PRIMARY KEY, rev INTEGER, body TEXT)').run()
 const row=await db.prepare('SELECT rev,body FROM office_days WHERE day=?').bind(day).first()
 const rev=row?.rev||0,s=row?JSON.parse(row.body):{votes:[],rounds:[],closed:false}
 // Count a completed game from the old version as today's first round.
 if(!s.rounds){
   s.rounds=s.votes.length?[{answer:s.answer,entries:s.votes.slice()}]:[]
   s.closed=false
 }
 const weekday=new Date(day+'T00:00Z').getUTCDay()
 const weekend=weekday===6||weekday===0
 const i=s.rounds.length
 const answer=answers[i]
 const options=weekend||s.closed?[]:choicesFor(day,i,answer)
 if(b.action==='backup'){
 const rows=(await db.prepare('SELECT day,body FROM office_days ORDER BY day').all()).results
 return reply({days:rows.map(r=>({day:r.day,scores:JSON.parse(r.body).votes.map(({name,points})=>({name,points}))}))})
 }
 if(b.action!=='state'){
 if(weekend)return fail('The next game is on Monday.',409)
 if(b.action!=='finish'||!Array.isArray(b.picks)||!b.picks.length||b.picks.length>roster.length)return fail('Choose a suburb first.')
 if(b.day!==day||b.rev!==rev||s.closed||b.index!==i)return fail('This round has changed. Reload to continue.',409)
 const entries=[]
 for(const pick of b.picks){
 const {name,guess}=pick||{}
 if(!roster.includes(name)||!options.includes(guess))return fail('Choose a player and a listed suburb.')
 if(entries.some(v=>v.name===name))return fail('Each player gets one pick.')
 const points=guess===answer?100:km(guess,answer)<=3?10:0
 entries.push({name,guess,points})
 }
 s.rounds.push({answer,entries})
 s.votes.push(...entries)
 s.closed=s.rounds.length===3
 const result=await db.prepare('INSERT INTO office_days VALUES(?,1,?) ON CONFLICT(day) DO UPDATE SET body=excluded.body, rev=office_days.rev+1 WHERE office_days.rev=?').bind(day,JSON.stringify(s),rev).run()
 if(!result.meta.changes)return fail('Another player submitted. Refresh first.',409)
 }
 const next=s.rounds.length
 const finished=weekend||s.closed
 const payload={day,rev:rev+Number(b.action!=='state'),roster,weekend,closed:finished,index:next,
   rounds:finished?s.rounds:[],history:[],options:finished?[]:choicesFor(day,next,answers[next]),locationName:finished?null:answers[next]}
 if(!finished)return reply(payload)
 const history=payload.history
 const rows=await db.prepare('SELECT day,body FROM office_days WHERE day>=? AND day<=? ORDER BY day').bind(day.slice(0,4)+'-01-01',day).all()
 for(const r of rows.results){
 const game=JSON.parse(r.body)
 if(game.closed||r.day<day)history.push(...game.votes.map(({name,points})=>({name,points})))
 }
 return reply(payload)
 }catch{return fail('Database request failed. Reload to check whether your guess saved.',500)}
}}
