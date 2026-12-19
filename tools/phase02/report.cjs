const fs=require('fs'),path=require('path'),assert=require('assert'),{read}=require('./mp4.cjs')
const docs='docs/phase-02/',dir=docs+'evidence/',json=p=>JSON.parse(fs.readFileSync(p))
const run=prefix=>json(dir+fs.readdirSync(dir).find(x=>x.startsWith(prefix))+'/runs.json')
const [before,after]=['before','after'].map(run)
const file=(n,s)=>fs.writeFileSync(docs+n+'.md',s)
const median=a=>a.every(Number.isFinite)?a.sort((a,b)=>a-b)[Math.floor(a.length/2)]:null
const pct=(a,b)=>a&&b!==null?((1-b/a)*100).toFixed(1)+'%':'—'
const key=x=>[x.w,x.h,x.cache,x.condition,x.page].join('|')
let perf='# Matched browser measurements\n\nLocal Windows Chrome 159.0.8154.110, 18 December 2026. Desktop 1440×900, tablet 768×1024, mobile 390×844 and small 320×568 at DPR 1. Desktop and 390 have three runs each. Tablet and small use single observations. Values are independent medians per matching condition. Each cell reads before → after. Positive savings mean fewer bytes or less time. See [all metrics](PERFORMANCE.csv) for per-type bytes, time changes, playback and counts.\n\nEach stage covered 102 navigations in one new isolated profile, same page order and Chrome harness. HTTP loopback preview with byte ranges, no production compression, worker bypass, HTTP cache cleared before each cold load. Warm home follows cold with max-age 600 for preview assets. Normal conditions have no added throttling. Constrained runs used 80 ms latency, 750,000 bytes/s down, 250,000 up and 4× CPU slowdown. Other diagnostic processes overlapped both sets and external fonts used live connections. No real device or field performance claim.\n\nInitial window ends 2 s after navigation command returns (5 s constrained). FCP, last observed LCP candidate and session-window CLS use that cutoff. Then the harness scrolls video or article gallery into view and samples again after 1.1 s (3 s constrained). Exercise bytes include initial bytes. They are not necessarily a complete video transfer. CDP counts HTTP starts including cache hits. Completed encoded bytes and partial data events approximate transfer. Startup is the first playing event from navigation start, including scroll wait. Missing metrics are not zero. Lighthouse, TBT and field INP were unavailable. No page or configuration was discarded. The final cone-only correction was on EHRT outside this timed set.\n'
const rows=[]
let section=''
for(const id of new Set(before.map(key))){
 const sets=[before,after].map(data=>data.filter(x=>key(x)===id))
 const [w,h,cache,condition,page]=id.split('|')
 assert(sets[0].length===sets[1].length&&sets[0].length===(['1440','390'].includes(w)?3:1))
 const f={width:w,height:h,cache,condition,page:page.split('.')[0],runs:sets[0].length}
 const label=w+'×'+h+' '+condition+' '+cache
 if(label!==section){
 section=label;perf+='\n## '+label+'\n\n| Page | FCP ms | LCP ms | CLS | Requests | Initial bytes | Saved | Exercised bytes | Saved | First play ms |\n|---|---|---|---|---|---|---|---|---|---|\n'
 }
 const cells=[f.page]
 for(const k of ['perf.fcp','perf.lcp','perf.cls','initial.requests','initial.bytes','final.bytes','media.startup','initial.Image','initial.Media','final.Image','final.Media','final.requests']){
 const [cat,field]=k.split('.'),[a,b]=sets.map(s=>median(s.map(x=>x[cat][field])))
 f[k+'.before']=a;f[k+'.after']=b;f[k+'.saved']=pct(a,b)
 const fmt=v=>v===null?'—':k==='perf.cls'?v.toFixed(4):Math.round(v)
 if(cells.length<=9)cells.push(fmt(a)+' → '+fmt(b))
 if(field==='bytes')cells.push(pct(a,b))
 }
 f.failedBefore=sets[0].flatMap(x=>x.failures).length;f.failedAfter=sets[1].flatMap(x=>x.failures).length
 perf+='| '+cells.join(' | ')+' |\n'
 rows.push(f)
 if(w==='1440'||w==='390')console.log(label,cells.join(' '))
}
const csv=a=>[Object.keys(a[0]).join(','),...a.map(x=>Object.values(x).join(','))].join('\n')
fs.writeFileSync(docs+'PERFORMANCE.csv',csv(rows))
file('BEFORE_AFTER_PERFORMANCE',perf)
const ch=json(dir+'changes.json'),a=ch.manifest
const proc=(p)=>path.basename(p)
let images='# Image delivery\n\nAll paths relative to the project. Both alternatives for each article are listed against the same input. Do not sum repeated source sizes. The smaller card and slider variants retain original high-density fallbacks. PSNR compares decoded RGB against a same-size uncompressed canvas reference. It does not measure downscaling loss. See [visual review](VISUAL_QUALITY_COMPARISON.md).\n\n| Source | Actual format | Source px | Original B | New WebP path | New px | Bytes | Saved | PSNR dB | Applied |\n|---|---|---|---:|---|---|---:|---:|---:|---|\n'
let videos='# Video delivery\n\nAll tracks are H.264 MP4 at 1280×720, 16:9 and 24 fps before and after. Product clips retain 361 frames. The eight new AVC tracks use a 48-frame keyframe interval, indexed sample sizes, presentation offsets and front-loaded movie metadata. Approximate average kbps uses file size divided by video track duration. The muted Tier 3 clip keeps its compressed picture stream. No customer-controlled sound was removed.\n\n| Input → output | Track seconds | kbps before → after | Before B | After B | Saved | Frame PSNR range dB | Local result |\n|---|---:|---|---:|---:|---:|---|---|\n'
const im=[...run('images-2026-12-18T05-28'),...run('images-2026-12-18T05-35')],enc=run('encode-2026-12-18T05-26-54')
for(const x of a){
 if(x.src.endsWith('.mp4')){
 const [u,v]=[x.src,x.to].map(p=>read(fs.readFileSync(p)).info),e=enc.find(r=>r.p===x.src)
 assert(u.count===v.count&&v.fast&&v.fps===24&&v.width===1280&&v.height===720)
 videos+='| '+x.src+' → '+proc(x.to)+' | '+v.duration.toFixed(3)+' | '+u.kbps+' → '+v.kbps+' | '+x.before+' | '+x.after+' | '+pct(x.before,x.after)+' | '+(e?Math.min(...e.psnr)+'–'+Math.max(...e.psnr):'unchanged stream')+' | seek passed |\n'
 }else{
 const r=im.find(r=>r.p===x.src&&r.name===proc(x.to));assert(r&&r.size===x.after)
 images+='| '+x.src+' | '+(x.src.endsWith('cone.png')?'JPEG':x.src.includes('Office-of-the-Army')?'PNG':'WebP')+' | '+r.source.join('×')+' | '+x.before+' | '+x.to+' | '+r.w+'×'+r.h+' | '+x.after+' | '+pct(x.before,x.after)+' | '+r.psnr+' | '+(x.keep?'responsive':'primary')+' |\n'
 }
}
file('IMAGE_OPTIMIZATION_REPORT',images)
file('VIDEO_OPTIMIZATION_REPORT',videos)
const source=[...new Set(a.map(x=>x.src))]
for(const p of [false,true]){
 const old=source.filter(s=>s.endsWith('.mp4')===p),n=a.filter(x=>x.src.endsWith('.mp4')===p)
 console.log('mp4',p,old.length,n.length,old.reduce((s,k)=>s+fs.statSync(k).size,0),n.reduce((s,k)=>s+k.after,0),n.filter(x=>!x.keep).reduce((s,k)=>s+k.before,0))
}
console.log(ch.pages)
