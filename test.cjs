const db=new (require('node:sqlite').DatabaseSync)(':memory:')
const env={OFFICE_KEY:'test',DB:{prepare(sql){
 const st=db.prepare(sql)
 return {bind(...v){this.v=v;return this},first(){return st.get(...this.v)},all(){return {results:st.all(...this.v||[])}},run(){return {meta:st.run(...this.v||[])}}}
}}}
const worker=require('./worker.mjs').default
const fetch=(url,init)=>worker.fetch(new Request('https://example.org'+url,init),env)
const vm=require('node:vm'),fs=require('fs'),assert=require('assert')
const source=fs.readFileSync('public/index.html','utf8').split('<script>')[1].split('</script>')[0].trimEnd().replace(/start\(\)$/,'')
const store={},ids={}
const el=()=>({getContext:()=>null,style:{},hidden:false,querySelectorAll:()=>[],clientWidth:0,clientHeight:0,innerHTML:'',reset(){},replaceChildren(){},addEventListener(){},appendChild(){},setAttribute(){}})
let context={fetch,navigator:{onLine:false},location:{protocol:'file:',hostname:''},window:{addEventListener(){}},document:{querySelectorAll:()=>[],getElementById:id=>ids[id]??=el(),documentElement:{cloneNode:()=>el()}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},ResizeObserver:class{observe(){}},console,setTimeout,clearTimeout,setInterval:()=>{},devicePixelRatio:1,assert}
vm.runInNewContext(source+`
;(async()=>{
code='test';source='street';write('key','stub')
let g=0,lookups=0,cb=null
let st={StreetViewPreference:{NEAREST:1},StreetViewSource:{GOOGLE:1,OUTDOOR:2}}
mapsPromise=Promise.resolve(st)
sv={getPanorama:(o,fn)=>{lookups++;if(lookups===1)return fn(null,'ZERO_RESULTS');fn({location:{pano:'verified'+lookups,latLng:{lat:()=>-32,lng:()=>115.78}}},'OK')}}
gc={geocode:(o,fn)=>{g++;fn([{address_components:[{long_name:g===1?'other suburb':target(today(),'street'),types:['locality']}]}],'OK')}}
pano={setVisible(){},setPov(){},setZoom(){},getPano(){return ''},addListener:(e,f)=>{cb=f;return {remove(){}}},getStatus:()=>'OK',setPano:()=>cb()}
await start();assert.equal(lookups,3);assert(loaded)
await submit('A',round.answer)
await submit('a',round.answer);assert.equal(state.votes.length,1)
await start();assert.equal(state.votes.length,1)
await submit('B',round.answer)
await changeView(1);await submit('C',round.answer)
await changeView(1);await changeView(2);await submit('D',round.answer)
stage=3;await submit('E',round.answer)
assert(!state.votes[0].guess)
await reveal();assert.deepEqual(state.history.map(v=>v.points),[100,100,75,50,25])
assert($('results').innerHTML.includes('A &amp; B'))
await start();assert(state.closed)
assert.equal((await api('backup')).days.length,1)
code='wrong';await assert.rejects(api('state'),/office code/)
console.log('Office game tests passed')
})() `,context)
