// Local contract checks. No network access or secret values.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const base='.phase-01/'+fs.readdirSync('.phase-01').filter(n=>/^\d{4}-[\dT-]+Z$/.test(n)).sort().pop()+'/candidate/'
const read=p=>fs.readFileSync(p.startsWith('tools/')?p:base+p,'utf8')
const events={},origin='https://example.invalid'
const ctx=vm.createContext({URL,self:{location:{origin},addEventListener:(k,f)=>events[k]=f}})
const evaluate=s=>vm.runInContext(s,ctx)
evaluate(read('sw.js'))
const tests=[]
function check(name,value){tests.push({name,pass:!!value});assert(value,name)}
const rows=read('tools/phase01/public.txt').trim().split(/\r?\n/)
const paths=rows.filter(p=>p.endsWith('.html')).map(p=>'/'+p)
check('public cache paths',JSON.stringify([...evaluate('PUBLIC_PAGES')].sort())===JSON.stringify(['/',...paths].sort()))
for(const [name,request] of Object.entries({
 foreign:{url:'https://other.invalid/'},admin:{url:origin+'/admin/'},query:{url:origin+'/?account=1'},post:{method:'POST'},auth:{headers:new Headers({Authorization:'test'})},range:{headers:new Headers({Range:'bytes=0-99'})},asset:{mode:'cors',destination:'image',url:origin+'/private/photo.png'}
})){
 let handled=false
 events.fetch({request:{url:origin+'/',mode:'navigate',headers:new Headers(),method:'GET',...request},respondWith:()=>{handled=true}})
 check('bypass '+name,!handled)
}
for(const [name,props,headers] of [['public',{},{}],['private',{}, {'cache-control':'private'}],['no-store',{}, {'cache-control':'no-store'}],['cookie',{}, {vary:'Cookie'}],['redirect',{redirected:true},{}],['missing',{status:404},{}],['opaque',{type:'opaque'},{}],['non-html',{}, {'content-type':'application/json'}]]){
 ctx.response={type:'basic',status:200,url:origin+'/',headers:new Headers({'content-type':'text/html',...headers}),...props}
 check('response '+name,evaluate('publicResponse(response,/^text\\/html/)')===(name==='public'))
}
const source=read('assets/js/search.js')
const filter=source.match(/search\(q\)\.filter\((item =>[\s\S]*?)\);/)[1]
const accept=vm.runInNewContext('('+filter+')')
const links=[...source.matchAll(/url:\s*"([^"]+)"/g)].map(m=>m[1])
check('all '+links.length+' search destinations retained',links.length>0&&links.every(url=>accept({url})))
check('invalid search destinations rejected',['//other.invalid','https://other.invalid/','/pages/../index.html','/pages/Contact.html?other=1',null].every(url=>!accept({url})))
const assistant=read('assets/js/assistant.js')
const contact=vm.runInNewContext('('+assistant.slice(assistant.indexOf('function destinationFor('),assistant.indexOf('function continuation(')).trim()+')',{URL,siteRoot:new URL(origin+'/')})
check('approved contact',contact('mailto:mrk@della-group.com')&&contact('tel:+639260355668'))
check('unexpected contacts',!contact('mailto:test@example.invalid')&&!contact('tel:123')&&!contact('https://other.invalid'))
const {valid}=require('../phase01/policy.cjs')
check('private path exclusion',['.env','.git/config','tools/test.js','assets/js/debug.log','docs/phase-03/test.md','assets/images/archive.zip','pages/Poseidon.html','pages/GunFlash.html'].every(p=>!valid(p)))
fs.writeFileSync('docs/phase-04/evidence/contracts.json',JSON.stringify(tests,null,2))
console.log(tests.length,'checks passed')