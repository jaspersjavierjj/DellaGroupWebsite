const fs=require('fs')
const root='docs/phase-01/evidence/'
const runs=fs.readdirSync(root).sort().flatMap(name=>{
 const f=root+name+'/runs.json'
 if(!fs.existsSync(f))return []
 const rows=JSON.parse(fs.readFileSync(f)).filter(r=>r.url)
 if(rows.length!==16||rows.some(r=>r.url!==r.data.url||!['complete','interactive'].includes(r.data.state)))return []
 return [rows]
}).slice(-3)
if(runs.length!==3)throw Error('Need three complete two-viewport runs')
const out=['width,url,n,ttfbMs,fcpMs,lcpCandidateMs,shiftSum,requests,finished,finishedBytes,Script,Stylesheet,Image,Media,Font,stillLoading']
const median=a=>a.every(Number.isFinite)?a.sort((a,b)=>a-b)[1]:'NA'
for(const first of runs[0]){
 const group=runs.map(rows=>rows.find(r=>r.w===first.w&&r.h===first.h&&r.url===first.url&&r.browser===first.browser&&r.data.version===first.data.version))
 if(group.includes(undefined))throw Error('Different conditions or version')
 const fields=['ttfb','fcp','lcp','shiftSum'].map(k=>median(group.map(r=>r.data[k])))
 for(const k of ['requests','finished','bytes'])fields.push(median(group.map(r=>r[k])))
 for(const k of ['Script','Stylesheet','Image','Media','Font'])fields.push(median(group.map(r=>r.sizes[k]||0)))
 out.push([first.w,first.url,3,...fields,group.filter(r=>r.data.state!=='complete').length].join(','))
}
fs.writeFileSync(root+'medians.csv',out.join('\n')+'\n')
console.log(out.join('\n'))
