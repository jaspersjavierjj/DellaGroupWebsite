// Run from the repository root after trace1, traceA and traceB.
const fs=require('fs'),dir='docs/phase-02b/',ev=dir+'evidence/'
const sets=fs.readdirSync(ev).filter(n=>n.startsWith('trace')&&fs.existsSync(ev+n+'/runs.json')).sort()
const data=sets.map(n=>[n,JSON.parse(fs.readFileSync(ev+n+'/runs.json'))])
const phases=['1B','2A','2B'],rows=[],dirs=[]
for(const [i,mode] of ['trace1','traceA','traceB'].entries()){
 const pair=data.filter(([n,a])=>n.startsWith(mode+'-')&&a.length===54).at(-1)
 if(!pair)throw Error('Incomplete '+mode)
 dirs.push(pair[0])
 for(const r of pair[1]){
 const f=r.first,l=r.last
 rows.push({phase:phases[i],page:r.page,profile:r.slow?'limited':r.w===390?'mobile':'desktop',cache:r.cache,trial:r.trial,windowMs:r.windowMs,
 domBytes:r.nav,lcpBytes:r.atLCP,windowBytes:r.initial,imageBytes:r.images,videoBytes:r.media,requests:r.requests,
 fcpMs:f.fcp,lcpMs:f.lcp,cls:f.cls,initialTarget:f.target?.slice(0,2).join('.'),snapshotMs:f.now,top:f.top,initialPlaybackSec:f.clock,initialBufferSec:f.buffer,
 firstDataMs:l.loaded,playingMs:l.play,playingBy8s:Number(l.play<=8000),through1sVideoBytes:r.oneSec,endBytes:r.final,endMs:l.now,endPlaybackSec:l.clock,endLcpMs:l.lcp,endTarget:l.target?.slice(0,2).join('.'),failed:r.failed.length,cancelled:r.cancel,incomplete:r.pending,ranges:r.clips.map(c=>c.range).join(' | ')})
 }
}
const keys=Object.keys(rows[0])
const csv=a=>a.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')
fs.writeFileSync(dir+'PERFORMANCE.csv',[csv(keys),...rows.map(r=>csv(keys.map(k=>r[k])))].join('\r\n')+'\r\n')
const lines=['# Matched three-state results','','Each numeric cell shows median [minimum to maximum]. A count below three means incomplete observations. A dash means unavailable. Bytes are decimal, timings in ms and clocks in seconds. See [method](PERFORMANCE_REFINEMENT_REPORT.md) and [per-run data](PERFORMANCE.csv).','',...dirs.map((n,i)=>'- ['+phases[i]+' '+n+'](evidence/'+n+'/runs.json)')]
const fmt=n=>+n.toFixed(4)
function stat(g,k){
 const a=g.map(r=>r[k]).filter(Number.isFinite).sort((x,y)=>x-y)
 if(!a.length)return '-'
 return fmt((a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2)+' ['+fmt(a[0])+' to '+fmt(a.at(-1))+']'+(a.length<3?' n='+a.length:'')
}
for(const [section,fields] of Object.entries({
 'Navigation and initial transfer':['domBytes','lcpBytes','windowBytes','imageBytes','videoBytes','requests'],
 'Rendering':['fcpMs','lcpMs','endLcpMs','cls','firstDataMs'],
 'Playback':['initialPlaybackSec','initialBufferSec','playingMs','through1sVideoBytes','endPlaybackSec','endBytes'],
 'Network outcomes':['failed','cancelled','incomplete','snapshotMs','endMs']
})){
 lines.push('','## '+section,'','|Page / profile / cache|Stage|'+fields.join('|')+'|','|---|---|'+fields.map(()=> '---').join('|')+'|')
 for(const page of ['Home','Dfhs','Tsps'])for(const profile of ['desktop','mobile','limited'])for(const cache of ['cold','warm'])for(const phase of phases){
 const g=rows.filter(r=>r.page===page&&r.profile===profile&&r.cache===cache&&r.phase===phase)
 if(g.length!==3)throw Error('Unmatched condition')
 lines.push('|'+[page+' / '+profile+' / '+cache,phase,...fields.map(k=>stat(g,k))].join('|')+'|')
 if(section==='Rendering'&&cache==='cold')console.log(page,profile,phase,...['windowBytes','videoBytes','lcpMs','endLcpMs','playingMs'].map(k=>stat(g,k)),g.map(r=>r.playingBy8s).join(''))
 }
}
fs.writeFileSync(dir+'BEFORE_AFTER_PERFORMANCE.md',lines.join('\n')+'\n')
console.log('failures',rows.reduce((s,r)=>s+r.failed,0))