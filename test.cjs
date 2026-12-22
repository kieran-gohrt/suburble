const db=new (require('node:sqlite').DatabaseSync)(':memory:')
const env={DB:{prepare(sql){
 const st=db.prepare(sql)
 return {bind(...v){this.v=v;return this},first(){return st.get(...this.v)},all(){return {results:st.all(...this.v||[])}},run(){return {meta:st.run(...this.v||[])}}}
}}}
const worker=require('./worker.mjs').default
const fetch=(url,init)=>worker.fetch(new Request('https://example.org'+url,init),env)
const vm=require('node:vm'),fs=require('fs'),assert=require('assert')
const source=fs.readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0].trimEnd().replace(/start\(\)$/,'')
const store={},ids={}
const el=()=>({classList:{toggle(){}},showModal(){},close(){},getContext:()=>null,style:{},hidden:false,querySelectorAll:()=>[],clientWidth:0,clientHeight:0,innerHTML:'',reset(){},replaceChildren(){},addEventListener(){},appendChild(){},setAttribute(){}})
let context={Date,fetch,navigator:{onLine:false},location:{protocol:'file:',hostname:''},window:{addEventListener(){}},document:{querySelectorAll:()=>[],getElementById:id=>ids[id]??=el(),documentElement:{cloneNode:()=>el()}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},ResizeObserver:class{observe(){}},console,setTimeout,clearTimeout,setInterval:()=>{},devicePixelRatio:1,assert}
async function run(hash){context.location.hash=hash;context.fetch=hash?()=>{throw Error("Practice attempted network access")}:fetch;return vm.runInNewContext(source+`
;(async()=>{
source='street';write('key','stub')
let g=0,lookups=0,cb=null
let st={StreetViewPreference:{NEAREST:1},StreetViewSource:{GOOGLE:1,OUTDOOR:2}}
mapsPromise=Promise.resolve(st)
sv={getPanorama:(o,fn)=>{lookups++;if(lookups===1)return fn(null,'ZERO_RESULTS');fn({location:{pano:'verified'+lookups,latLng:{lat:()=>-32,lng:()=>115.78}}},'OK')}}
gc={geocode:(o,fn)=>{g++;fn([{address_components:[{long_name:g===1?'other suburb':round.answer,types:['locality']}]}],'OK')}}
pano={setVisible(){},setPov(){},setZoom(){},getPano(){return ''},addListener:(e,f)=>{cb=f;return {remove(){}}},getStatus:()=>'OK',setPano:()=>cb()}
await start()
if(!testing&&state.weekend){
 assert(state.closed);assert.equal(lookups,0);assert(!$('leader').hidden)
 await assert.rejects(api('finish',{index:0,picks:[]}),/Monday/)
 return
}
const choose=n=>$('options').onclick({target:{closest:()=>({dataset:{suburb:n}})}})
const answers=new Set()
for(let i=0;i<3;i++){
 assert(loaded);assert.equal(state.index,i);assert($('leader').hidden)
 assert.equal(state.options.length,10);assert.equal(new Set(state.options).size,10)
 assert(state.options.includes(round.answer));answers.add(round.answer)
 const before=lookups
 choose(round.answer);choose(round.answer)
 assert.equal(lookups,before)
 if(!testing){
 await start();assert.equal(active,'Ben')
 assert.equal(state.index,i)
 await assert.rejects(api('finish',{index:i,picks:[selected()[0],selected()[0]]}),/one pick/)
 await assert.rejects(api('finish',{index:i+1,picks:selected()}),/changed/)
 }
 choose(round.answer);choose(round.answer)
 assert.equal(active,'Tash')
 choose(round.answer)
 assert.equal(active,'Trist')
 choose(round.answer)
 await $('lock').onclick()
}
assert.equal(answers.size,3);assert(state.closed)
assert($('results').innerHTML.includes('300 pts'))
assert($('results').innerHTML.includes('Greg &amp; Kez'))
if(testing){
 assert($('leader').hidden)
 await assert.rejects(api('state'),/Test mode/)
 return
}
if(new Date(day).getUTCDay()===5)assert($('results').innerHTML.includes('Monday'))
else assert($('results').innerHTML.includes('tomorrow'))
await start();assert(state.closed);assert(!$('leader').hidden)
assert.equal(state.rounds.length,3)
for(const n of ['Tash','Trist'])assert($('scores').innerHTML.includes(n))
await assert.rejects(api('finish',{index:3,picks:[{name:'Ben',guess:'Perth'}]}),/changed/)
assert.equal((await api('backup')).days.at(-1).scores.length,18)
})() `,{...context})}
const realDate=Date
let stamp
global.Date=context.Date=class extends realDate{constructor(...args){super(...(args.length?args:[stamp]))}}
;(async()=>{
 for(const d of ['2026-12-24','2026-12-25','2026-12-26','2026-12-27','2026-12-28']){
 stamp=d+'T01:00:00Z'
 await run('');console.log('Passed',d)
 }
 stamp='2026-12-25T16:00:00Z'
 await run('#test')
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM office_days').get().n,3)
 const get=async data=>(await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})).json()
 assert((await get({action:'state'})).weekend)
 stamp='2026-12-28T16:00:00Z'
 db.prepare('INSERT INTO office_days VALUES(?,?,?)').run('2026-12-29',1,JSON.stringify({closed:true,votes:[{name:'Ben',guess:'Perth',points:100}],answer:'Perth'}))
 let s=await get({action:'state'})
 assert.equal(s.index,1)
 for(let index=1;index<3;index++)s=await get({action:'finish',day:s.day,rev:s.rev,index,picks:[{name:'Kez',guess:s.locationName}]})
 assert.equal(s.history.length,57)
 console.log('Passed test mode, Perth midnight and old leaderboard migration')
})().catch(e=>{console.error(e);process.exitCode=1})
