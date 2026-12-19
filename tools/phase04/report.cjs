const fs=require('fs'),root='docs/phase-04/',base=root+'evidence/'
function rows(name){
 const dir=fs.readdirSync(base).filter(p=>p.startsWith(name+'-')).sort().at(-1)
 return JSON.parse(fs.readFileSync(base+dir+'/runs.json'))
}
function median(a){
 const b=a.filter(Number.isFinite).sort((a,b)=>a-b),n=b.length
 return n?+((b[Math.floor(n/2)]+b[Math.ceil(n/2)-1])/2).toFixed(3):''
}
const keys='fcp lcp cls tasks longMs nodes translation playing overflow requests cancel ScriptDuration V8CompileDuration RecalcStyleDuration LayoutDuration TaskDuration Script Stylesheet Font Media Total'.split(' ')
const csv=[['stage','page','width','height','slow','cache','runs','failures',...keys.flatMap(k=>[k,k+'Min',k+'Max'])]]
for(const stage of ['original','before','dev','after','after-recheck','before-recheck','original-recheck']){
 const samples=rows(stage.includes('-')?stage:stage+'-lab')
 const expected=stage.includes('-')?12:['original','dev'].includes(stage)?24:100
 if(samples.length!==expected)throw Error('Incomplete '+stage)
 console.log(stage,samples.length,samples.filter(x=>x.failed.length).length,samples.filter(x=>x.overflow>0).length)
 for(const group of Object.values(Object.groupBy(samples,x=>[x.page,x.w,x.slow,x.cache].join('/')))){
 const {page,w,h,slow,cache}=group[0]
 const line=[stage,page,w,h,slow,cache,group.length,group.flatMap(r=>r.failed).length]
 const result={}
 for(const k of keys){
 const v=group.map(r=>r[k]).filter(Number.isFinite)
 result[k]=median(v)
 line.push(result[k],v.length?Math.min(...v):'',v.length?Math.max(...v):'')
 }
 csv.push(line)
 if(page==='Home'&&[1440,390].includes(w)&&cache==='cold')console.log(w,slow,...'fcp lcp cls ScriptDuration Script Stylesheet Total requests'.split(' ').map(k=>result[k]))
 }
}
fs.writeFileSync(root+'PERFORMANCE.csv',csv.map(r=>r.join(',')).join('\n')+'\n')
for(const stage of ['before','dev','after']){
 const profiles=rows(stage+'-profile').filter(x=>x.interactions)
 for(const x of profiles){
 const {data,timing}=x.interactions
 const links=r=>JSON.stringify(r.interactions.data.map(d=>d.list.map(q=>q.links)))
 const ref=rows('before-profile').find(y=>y.w===x.w&&y.interactions)
 console.log(stage,x.w,links(x)===links(ref),data.flatMap(d=>d.list).length,median(data.flatMap(d=>d.list.map(q=>q.elapsed))),median(data.slice(1).map(d=>d.ms)),median(timing.map(t=>t.elapsed)),median(timing.map(t=>t.total)),JSON.stringify(x.listeners))
 }
}