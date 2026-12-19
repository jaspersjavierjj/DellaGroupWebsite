const fs=require('fs'),path=require('path'),crypto=require('crypto'),{read}=require('./mp4.cjs')
const out='docs/phase-02/',dir=out+'evidence/'
const json=p=>JSON.parse(fs.readFileSync(p))
const layout=json(dir+'layout-2026-12-18T05-32-17-885Z/runs.json')
const changes=json(dir+'changes.json').manifest
const files=json('.phase-01/2026-12-18T05-35-54-516Z/manifest.json').files.map(r=>r.path)
const original=json('.phase-01/2026-12-18T01-50-04-331Z/manifest.json').files.map(r=>r.path)
const pages=files.filter(p=>p.endsWith('.html')),html=pages.map(p=>[p,fs.readFileSync(p,'utf8').replace(/<!--[\s\S]*?-->/g,'')])
const scripts=files.filter(p=>/\.(css|js|json)$/.test(p)).map(p=>[p,fs.readFileSync(p,'utf8')])
function detect(b){
 if(b.toString('ascii',4,8)==='ftyp')return {format:'MP4',...read(b).info}
 if(b.toString('ascii',8,12)==='WEBP'){
 const k=b.toString('ascii',12,16)
 if(k==='VP8X')return {format:'WebP',width:b.readUIntLE(24,3)+1,height:b.readUIntLE(27,3)+1,alpha:!!(b[20]&16)}
 if(k==='VP8 ')return {format:'WebP',width:b.readUInt16LE(26)&16383,height:b.readUInt16LE(28)&16383,alpha:false}
 if(k==='VP8L')return {format:'WebP',width:(b.readUInt32LE(21)&16383)+1,height:((b.readUInt32LE(21)>>14)&16383)+1,alpha:!!(b[24]&16)}
 }
 if(b.readUInt32BE()===0x89504e47)return {format:'PNG',width:b.readUInt32BE(16),height:b.readUInt32BE(20),alpha:[4,6].includes(b[25])||b.includes(Buffer.from('tRNS'))}
 if(b.readUInt16BE()===0xffd8)for(let i=2;i<b.length-8;){
 if([192,193,194,195].includes(b[i+1]))return {format:'JPEG',width:b.readUInt16BE(i+7),height:b.readUInt16BE(i+5),alpha:false}
 i+=b.readUInt16BE(i+2)+2
 }
 return {format:'review'}
}
const rows=[],dupes=new Map()
for(const p of new Set([...original,...files,'assets/video/DellaGroup_Corporation(1).mp4'])){
 if(!/\.(webp|png|jpg|jpeg|mp4|svg|webm|gif|avif)$/i.test(p))continue
 const b=fs.readFileSync(p),info=detect(b),digest=crypto.createHash('sha256').update(b).digest('hex')
 const hit=s=>s.includes(p)||s.includes('../'+p.slice(7))||s.includes('./'+path.basename(p))
 const sources=scripts.filter(([k,s])=>hit(s)).map(([k])=>k)
 const uses=new Set(html.filter(([k,s])=>hit(s)||sources.some(t=>s.includes(t))).map(([k])=>k))
 const seen=[]
 for(const page of layout.filter(x=>x.rows))for(const [url,w,x,y,fold,fit] of page.rows)if(url.replace('/hydarulic/cone.png','/hydarulic/cone.webp')===p){
 uses.add(page.p);seen.push({w,x,y,fold,fit})}
 const from=changes.filter(x=>x.src===p),to=changes.find(x=>x.to===p)
 const active=files.includes(p),article=p.includes('Office-of-the-Army')
 if(article&&active)uses.add('pages/Big_One.html')
 const sizes=w=>[...new Set(seen.filter(a=>a.w===w).map(a=>a.x+'x'+a.y+' '+a.fold+' '+a.fit))].join(' | ')||(article?'dynamic gallery':sources.length?'indirect, verify':'not observed')
 const oversize=seen.filter(a=>a.x&&a.y&&a.fit==='cover').some(a=>info.width>a.x*1.5&&info.height>a.y*1.5)
 rows.push({path:p,format:info.format,bytes:b.length,width:info.width,height:info.height,alpha:info.alpha??'N/A',videoSeconds:info.duration,codec:info.codec,fps:info.fps,kbps:info.kbps,audio:info.audio,fastStart:info.fast,package:active?'yes':'preserved source',pages:[...uses].join(' | '),dependencies:sources.join(' | '),desktop1440:sizes(1440),mobile390:sizes(390),role:p.includes('-poster.')?'poster':article?'gallery + thumbnails':sources.some(k=>k.endsWith('.css'))?'CSS':info.codec?'video':sources.length?'script or shared':'image',alternative:from.map(x=>x.to).join(' | ')||to?.src||(/Corporation/.test(p)?(p.includes('(1)')?'primary':'alternate (1)'):'none confirmed'),potential:!active?'held':from.length?'responsive':to?'optimized':info.alpha?'protect transparency':oversize?'review dimensions at DPR 2':b.length>350000?'review quality':'low or unmeasured',oversizeAt1x:info.codec?'review video fit':oversize?'yes in sampled slot':seen.length?'no clear excess or hidden':'unknown',duplicateOf:dupes.get(digest),sha256:digest})
 dupes.set(digest,p)
}
function csv(file,a){
 const keys=Object.keys(a[0]);const line=r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')
 fs.writeFileSync(out+file,[line(keys),...a.map(r=>line(keys.map(k=>r[k])))].join('\r\n')+'\r\n')
}
csv('MEDIA_INVENTORY.csv',rows)
const active=rows.filter(r=>r.package==='yes'&&r.pages).sort((a,b)=>b.bytes-a.bytes)
csv('TOP_20_ACTIVE.csv',active.slice(0,20))
console.log('total',rows.length,'referenced',active.length,'initial',rows.filter(r=>original.includes(r.path)).length)
for(const k of new Set(rows.map(r=>r.format)))console.log(k,rows.filter(r=>r.format===k).length)
console.log('mismatch',rows.filter(x=>!x.path.toLowerCase().endsWith(x.format==='JPEG'?'jpg':x.format.toLowerCase())).map(r=>[r.path,r.format,r.package]))
console.log(active.slice(0,20).map(x=>path.basename(x.path)+' '+x.bytes).join('\n'))
