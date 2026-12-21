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
const el=()=>({showModal(){},close(){},getContext:()=>null,style:{},hidden:false,querySelectorAll:()=>[],clientWidth:0,clientHeight:0,innerHTML:'',reset(){},replaceChildren(){},addEventListener(){},appendChild(){},setAttribute(){}})
let context={fetch,navigator:{onLine:false},location:{protocol:'file:',hostname:''},window:{addEventListener(){}},document:{querySelectorAll:()=>[],getElementById:id=>ids[id]??=el(),documentElement:{cloneNode:()=>el()}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},ResizeObserver:class{observe(){}},console,setTimeout,clearTimeout,setInterval:()=>{},devicePixelRatio:1,assert}
async function run(hash){context.location.hash=hash;context.fetch=hash?()=>{throw Error("Practice attempted network access")}:fetch;return vm.runInNewContext(source+`
;(async()=>{
source='street';write('key','stub')
let g=0,lookups=0,cb=null
let st={StreetViewPreference:{NEAREST:1},StreetViewSource:{GOOGLE:1,OUTDOOR:2}}
mapsPromise=Promise.resolve(st)
sv={getPanorama:(o,fn)=>{lookups++;if(lookups===1)return fn(null,'ZERO_RESULTS');fn({location:{pano:'verified'+lookups,latLng:{lat:()=>-32,lng:()=>115.78}}},'OK')}}
gc={geocode:(o,fn)=>{g++;fn([{address_components:[{long_name:g===1?'other suburb':round.answer,types:['locality']}]}],'OK')}}
pano={setVisible(){},setPov(){},setZoom(){},getPano(){return ''},addListener:(e,f)=>{cb=f;return {remove(){}}},getStatus:()=>'OK',setPano:()=>cb()}
await start();assert.equal(lookups,3);assert(loaded)
assert.equal(state.options.length,10)
assert.equal(new Set(state.options).size,10)
assert(state.options.includes(round.answer))
const choose=n=>$('options').onclick({target:{closest:()=>({dataset:{suburb:n}})}})
const finish=async()=>{$('lock').onclick();await $('yes').onclick()}
choose(round.answer);choose(round.answer)
assert.equal(lookups,3)
if(testing){
 await finish()
 assert(state.closed)
 assert.deepEqual(state.votes.map(v=>v.points),[100,100])
 assert(!$('banner').hidden&&$('leader').hidden)
 assert.notEqual(round.answer,target(today(),'street'))
 assert.equal(read('draft',null),null)
 await assert.rejects(api('finish'),/Test mode/)
 console.log('Practice isolated from leaderboard')
 return
}
await $('more').onclick();assert.equal(stage,1)
await start();assert.equal(active,'Ben');assert.equal(stage,1)
choose(round.answer);choose(round.answer)
const bad={stage:1,picks:[...selected().slice(0,2),selected()[0]]}
await assert.rejects(api('finish',bad),/one pick/)
await assert.rejects(api('finish',{stage:1,picks:[{name:'Greg',guess:'Not a suburb'}]}),/listed suburb/)
await finish()
assert(state.closed)
assert.deepEqual(state.history.map(v=>v.points),[75,75,75,75])
assert($('results').innerHTML.includes('Greg &amp; Kez'))
await start();assert(state.closed)
await assert.rejects(api('finish',bad),/changed/)
assert.equal((await api('backup')).days.length,1)
console.log('Daily round tests passed')
})() `, {...context})}
run('#test').then(()=>run('')).catch(e=>{console.error(e);process.exitCode=1})
