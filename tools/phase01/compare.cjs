const fs=require('fs'),crypto=require('crypto')
const phaseB=process.env.DELLA_PHASE_B==='1'
const dir=phaseB?'docs/phase-01b/evidence':'docs/phase-01/evidence'
fs.mkdirSync(dir,{recursive:true})
const base='https://della-group.com/'
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const headers='location content-type content-length content-security-policy content-security-policy-report-only strict-transport-security x-content-type-options x-frame-options referrer-policy permissions-policy cache-control etag last-modified content-encoding access-control-allow-origin access-control-allow-credentials access-control-expose-headers access-control-allow-headers access-control-allow-methods server vary'.split(' ')
const scripts='language i18n website-knowledge website-search assistant assistant-replies common search security cache performance index'.split(' ').map(n=>'assets/js/'+n+'.js').concat('sw.js')
const pages=['index.html',...'About Industrial Healthcare Infrastructure Defense Tsps Contact'.split(' ').map(n=>'pages/'+n+'.html')]
const urls=[...pages,...scripts,'assets/css/index.css','assets/css/language.css','assets/languages/en.json','assets/languages/es.content.json','assets/video/DellaGroup_Corporation.mp4','robots.txt','sitemap.xml','http://della-group.com/','http://www.della-group.com/','https://www.della-group.com/','https://www.della-group.com/robots.txt','https://www.della-group.com/wp-sitemap.xml','https://www.della-group.com/wp-sitemap-posts-page-1.xml']
const refs=s=>[...s.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)=["']([^"']+)/gi)].map(m=>m[1]).filter(p=>!p.startsWith('http'))
;(async()=>{
if(phaseB){
 const original=JSON.parse(fs.readFileSync('.phase-01/2026-12-18T01-33-33-565Z/validation.json'))
 for(const err of original.errors){
 const target=err.split(' -> ')[1]
 if(!/^assets\/images\//.test(target))continue
 urls.push(target)
 if(target.includes('engagement/'))urls.push(target.replace(/_HD\.webp$/,'_HD.png').replace('Artillery.jpg','Artillery.webp'))
 }
 urls.push('assets/images/img/tier/supportequipment/hydarulic/cone.png')
 for(const p of ['assets/js/language.js','assets/js/i18n.js','assets/css/language.css','assets/languages/en.json','assets/languages/es.content.json'])urls.push('https://www.della-group.com/'+p)
}
const results=[]
for(const p of urls){
 const url=p.startsWith('http')?p:base+(p==='index.html'?'':p)
 const local=fs.existsSync(p)?fs.readFileSync(p):null
 const row={url,at:new Date().toISOString(),local:local&&[local.length,sha(local)],classification:'Requires manual verification'}
 try{
 const t=performance.now(),res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(25000)})
 row.headersMs=Math.round(performance.now()-t)
 row.status=res.status
 row.headers=Object.fromEntries(headers.map(k=>[k,res.headers.get(k)]))
 const b=Buffer.from(await res.arrayBuffer()),s=p.endsWith('.mp4')?'':b.toString()
 row.production=[b.length,sha(b)]
 if(phaseB&&res.status===301&&p.startsWith('assets/images/')&&row.headers.location==='https://www.della-group.com/'+p)urls.push(row.headers.location)
 if(res.status===404&&local) row.classification='Missing in production'
 if(res.status===200){
 const html=/text\/html/i.test(row.headers['content-type'])
 if(html&&pages.includes(p)){row.productionRefs=refs(s);row.localRefs=refs(local.toString());row.navigation=[local.toString(),s].map(x=>sha(x.match(/<nav\b[\s\S]*?<\/nav>/i)?.[0]||''))}
 if(html&&!pages.includes(p)&&!p.startsWith('http'))row.issue='HTML returned for non-HTML path'
 else if(!p.startsWith('http'))row.classification=!local?'Missing locally':b.equals(local)?'Identical':'Different but version ownership unclear'
 if(p.endsWith('robots.txt'))row.rules=s.split(/\r?\n/).filter(l=>/^(User-agent|Sitemap|Disallow):/i.test(l))
 if(p.endsWith('.xml'))row.sitemap=[(s.match(/<loc>/g)||[]).length,(s.match(/<loc>[^<]+\/pages\//g)||[]).length]
 }
 }catch(e){row.error=e.cause?.code||e.name}
 results.push(row)
 console.log(p,row.status||row.error,row.production?.[0],row.classification)
}
fs.writeFileSync(dir+'/production.json',JSON.stringify(results,null,2))
if(results.some(r=>r.error))process.exitCode=1
})()
