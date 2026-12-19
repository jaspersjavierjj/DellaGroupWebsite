const fs=require('fs'),z=require('zlib'),path=require('path')
const dir='docs/phase-04/',ev=dir+'evidence/',before='.phase-01/2026-12-19T01-45-30-837Z/'
const after='.phase-01/'+fs.readdirSync('.phase-01').filter(n=>/^\d{4}-[\dT-]+Z$/.test(n)).sort().pop()+'/'
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p))
const old=json(before+'manifest.json'),now=json(after+'manifest.json')
const profiles=json(ev+fs.readdirSync(ev).find(n=>n.startsWith('before-profile'))+'/runs.json')
const files=now.files.map(x=>x.path),pages=files.filter(x=>x.endsWith('.html'))
function references(root){
 const map=new Map()
 for(const page of pages){
 const s=read(root+'candidate/'+page).replace(/<!--[\s\S]*?-->/g,'')
 let i=0
 for(const [tag] of s.matchAll(/<(?:script|link)\b[^>]*>/gi)){
 const href=tag.match(/(?:href|src)="([^"]+)"/)?.[1]
 if(!href||!/[.](?:css|js)(?:\?|$)/.test(href))continue
 const p=new URL(href,'https://local/'+page).pathname.slice(1)
 const list=map.get(p)||[]
 list.push(page+' @'+(++i)+' '+(p.endsWith('.css')?'stylesheet':tag.includes('module')?'module':tag.includes('defer')?'defer':tag.includes('async')?'async':'classic'))
 map.set(p,list)
 }
 }
 return map
}
const a=references(before),b=references(after)
const purpose={'assistant.js':'Local conversation UI and FAQ router','assistant-replies.js':'FAQ data','search.js':'Search catalog and results','website-knowledge.js':'Generated documents','website-search.js':'Knowledge matching','language.js':'Language menus','i18n.js':'Dictionary and content translation','common.js':'Navigation, reveals, scrolling and product playback','performance.js':'Dormant loading and reveal logic','cache.js':'Worker registration','sw.js':'Offline worker','security.js':'Client safety notices and navigation checks','globaltest.js':'TrustedBy globe controller','page-loader.js':'Page loader'}
const deps={'assistant.js':'assistant-replies, website-search, website-knowledge, search catalog, i18n','website-search.js':'website-knowledge','i18n.js':'language, assets/languages JSON','language.js':'localStorage, language change event','search.js':'dellaI18n and static catalog','common.js':'sessionStorage, video intersection and DOM events','cache.js':'sw.js','sw.js':'CacheStorage, static page allowlist','globaltest.js':'Three.js, globe.gl, GeoJSON and globe textures','assistant.css':'assistant.js','language.css':'language.js'}
const extra=['js','css'].flatMap(k=>fs.readdirSync('assets/'+k).filter(f=>f.endsWith('.'+k)&&!/gunflash|poseidon/i.test(f)).map(f=>'assets/'+k+'/'+f)).filter(p=>!files.includes(p))
function coverage(p,txt){
 const scores=[]
 for(const pf of profiles){
 const js=pf.js.find(r=>r[0]===p)
 if(js&&js[2])scores.push(js[1]/js[2])
 if(pf.css[p]){
 const bytes=new Uint8Array(txt.length)
 for(const [i,j] of pf.css[p])bytes.fill(1,i,j)
 scores.push(bytes.reduce((s,v)=>s+v,0)/txt.length)
 }
 }
 return scores.length?Math.round(100*Math.max(...scores))+'%':'unmeasured'
}
const gzip=s=>z.gzipSync(s,{level:9}).length
const rows=[...files.filter(p=>/\.(js|css)$/.test(p)),...extra].map(p=>{
 const name=path.basename(p),kind=path.extname(p).slice(1),approved=files.includes(p)
 const src=read(p),original=approved?read(before+'candidate/'+p):src,output=approved?read(after+'candidate/'+p):null
 const refs=b.get(p)||[],css=kind==='css'
 const urls=[...new Set([...src.matchAll(/(?:url|@import)\s*\(?["']?([^"')\s]+)/g)].map(m=>m[1]))]
 const beforeBytes=Buffer.byteLength(original),bytes=output?Buffer.byteLength(output):null
 return {path:p,kind,purpose:purpose[name]||name.split('.')[0]+(css?' styles':' behavior'),beforeBytes,readableBytes:Buffer.byteLength(src),outputBytes:bytes,savedPercent:output?+((1-bytes/beforeBytes)*100).toFixed(2):null,gzipBefore:gzip(original),gzipAfter:output?gzip(output):null,originalOrder:(a.get(p)||[]).join(' | '),currentOrder:refs.join(' | '),usage:!approved?'development only':p==='sw.js'?'worker via cache.js':refs.length>1?'shared':refs.length===1?'page':'review indirect',format:'external',dependencies:[deps[name],css?urls.join(' '):null].filter(Boolean).join(' ')||'DOM or standalone',peakSampleCoverage:coverage(p,original),review:!approved?'No public reference. Retain for development':p==='sw.js'?'Removed window loading. Keep worker':name==='index.css'?'Identical adjacent company grid removed':css?'Retain responsive and dynamic selectors':src!==original?'Targeted runtime change':'No runtime removal justified'}
})
function csv(p,rows){
 const cols=Object.keys(rows[0]),line=x=>x.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')
 fs.writeFileSync(dir+p,[line(cols),...rows.map(r=>line(cols.map(k=>r[k])))].join('\r\n')+'\r\n')
}
const screenshots=fs.readdirSync(ev+fs.readdirSync(ev).filter(n=>n.startsWith('after-qa-')).sort().at(-1)).filter(n=>n.endsWith('.png'))
for(const r of rows){
 const css=r.kind==='css'
 const name=r.path.split('/').pop()
 r.optimization=({'assistant.js':'Cache fallback keyword sets','search.js':'Cache normalized record fields','i18n.js':'Reuse catalog indexes','common.js':'Reduced motion branch','index.css':'Remove duplicate grid declaration','sw.js':'Worker context only'})[name]||''
 if(r.outputBytes && r.outputBytes<r.readableBytes)r.optimization+=' Deployment compaction'
 r.syntaxCheck=!r.outputBytes?'Excluded':name==='sw.js'?'Unchanged':'Passed'
 r.execution=css?'See aggregate style timings':!r.outputBytes?'Unmeasured':'No isolated CPU attribution'
 r.removedSelectors=css?'None beyond identical repeated grid block in index.css':''
 r.visualSamples=screenshots.filter(s=>r.currentOrder.toLowerCase().includes('/'+s.split('-').slice(1).join('-').replace('.png','.html').toLowerCase())).join(' | ')
 r.regression=!r.outputBytes?'Out of scope':css?'Partial, see visual report for sampled pages only':'See feature checks, no independent per-script test'
}
csv('CODE_INVENTORY.csv',rows)
const list=[]
for(const kind of ['js','css']){
 const all=rows.filter(r=>r.kind===kind).sort((a,b)=>b.beforeBytes-a.beforeBytes)
 const deployed=all.filter(x=>x.outputBytes)
 const sum=k=>deployed.reduce((n,x)=>n+x[k],0)
 console.log(kind,all.length,deployed.length,deployed.filter(x=>x.outputBytes<x.readableBytes).length,...['beforeBytes','readableBytes','outputBytes','gzipBefore','gzipAfter'].map(sum))
 list.push(...all.slice(0,20))
}
csv('TOP_20_BY_TYPE.csv',list)
const diffs=now.files.filter(f=>old.files.find(x=>x.path===f.path)?.sha256!==f.sha256)
csv('CHANGED_OUTPUTS.csv',diffs.map(f=>({path:f.path,editedSource:f.sourceHash!==old.files.find(x=>x.path===f.path)?.sha256,compacted:f.sourceHash!==f.sha256,sourceHash:f.sourceHash,outputHash:f.sha256})))
console.log('changed',diffs.length,'HTML',diffs.filter(f=>f.path.endsWith('.html')).length,'unchanged errors',JSON.stringify(json(before+'validation.json').errors.sort())===JSON.stringify(json(after+'validation.json').errors.sort()))
const stats={}
for(const file of fs.readdirSync(ev).filter(f=>f.includes('-lab-')&&fs.existsSync(ev+f+'/runs.json'))){
 for(const row of json(ev+file+'/runs.json'))for(const font of row.fonts){
 const f=stats[font.path]??={path:font.path,host:font.host,mime:font.mime,maxObservedBytes:0,pages:new Set()}
 f.maxObservedBytes=Math.max(f.maxObservedBytes,font.bytes)
 f.pages.add(row.page)
 }
}
csv('FONTS.csv',Object.values(stats).map(f=>({...f,pages:[...f.pages].join(' | ')})))