module.exports=async({call,run,results,save,size,local,wait,watch,browser})=>{
 const styles=new Map()
 watch(({method,params:p})=>{if(method==='CSS.styleSheetAdded')styles.set(p.header.styleSheetId,p.header.sourceURL)})
 await call('Profiler.enable');await call('DOM.enable');await call('CSS.enable')
 for(const [w,h,p] of [[1440,900,''],[390,844,''],[390,844,'pages/Tsps.html'],[844,390,'pages/Big_One.html?article=army-quartermaster']]){
 await size(w,h)
 await call('Profiler.startPreciseCoverage',{callCount:true,detailed:true})
 await call('CSS.startRuleUsageTracking')
 await call('Page.navigate',{url:local+p});await wait(2100)
 const row={browser,w,h,p}
 if(!p){
 row.interactions=await run('('+queries.toString()+')()')
 row.listeners=[]
 for(let i=0;i<2;i++){
 await run('('+cycles.toString()+')()')
 await call('HeapProfiler.collectGarbage')
 row.listeners.push(await call('Memory.getDOMCounters'))
 }
 }else{
 await run("document.querySelector('video,#articleGallery')?.scrollIntoView({behavior:'instant'})");await wait(900)
 }
 const {result}=await call('Profiler.takePreciseCoverage')
 row.js=result.filter(x=>x.url.startsWith(local+'assets/')).map(s=>{
 const ranges=s.functions.flatMap(f=>f.ranges).sort((a,b)=>a.startOffset-b.startOffset||b.endOffset-a.endOffset)
 const n=ranges[0]?.endOffset||0,used=new Uint8Array(n)
 for(const r of ranges)used.fill(Number(r.count>0),r.startOffset,r.endOffset)
 return [s.url.split('?')[0].slice(local.length),used.reduce((a,b)=>a+b,0),n]
 })
 await call('Profiler.stopPreciseCoverage')
 const {ruleUsage}=await call('CSS.stopRuleUsageTracking')
 row.css={}
 for(const r of ruleUsage){
 const url=styles.get(r.styleSheetId)
 if(r.used&&url?.startsWith(local+'assets/'))(row.css[url.slice(local.length).split('?')[0]]??=[]).push([r.startOffset,r.endOffset])
 }
 row.fonts=await run("Array.from(document.fonts).filter(x=>x.status==='loaded').map(x=>[x.family,x.weight,x.style])")
 results.push(row);save();console.log(p,w,row.js.length)
 }
}
async function cycles(){
 const wait=n=>new Promise(r=>setTimeout(r,n))
 for(let i=0;i<5;i++){
 document.querySelector('.search-link').click();await wait(80)
 document.querySelector('.site-search-close').click();await wait(400)
 }
}
async function queries(){
 const wait=n=>new Promise(r=>setTimeout(r,n))
 const q=s=>document.querySelector(s),data=[]
 q('.search-link').click();await wait(400)
 const input=q('#siteSearchInput')
 for(const id of ['en','es','de','fil','en','es','de','fil','en']){
 const t=performance.now()
 if(document.documentElement.lang!==id){
 const ready=new Promise(ok=>window.addEventListener('della:translationsready',ok,{once:true}))
 window.dellaLanguage.setLanguage(id)
 await Promise.race([ready,wait(3000)])
 }
 const ms=performance.now()-t
 const list=[]
 for(const text of ['TSPS','RDSS','solar','field shelter','healthcare','industria','Wasser','defensa','about','unknown phrase']){
 input.value=text
 const start=performance.now()
 input.dispatchEvent(new Event('input',{bubbles:true}))
 const elapsed=performance.now()-start
 list.push({text,elapsed,links:[...document.querySelectorAll('.site-search-result')].map(a=>[a.getAttribute('href'),a.textContent.trim()])})
 }
 data.push({id,actual:document.documentElement.lang,ms,list})
 }
 q('.site-search-close').click();await wait(500)
 q('.help-launch').click()
 const chat=q('#help-panel input'),timing=[]
 for(const text of ['RDSS','yes','mission','new conversation']){
 chat.value=text
 const start=performance.now()
 chat.form.requestSubmit()
 const elapsed=performance.now()-start
 while(!q('.help-typing').hidden&&performance.now()-start<4000)await wait(20)
 timing.push({text,elapsed,total:performance.now()-start})
 }
 const dictionaries=performance.getEntriesByType('resource').filter(r=>r.name.includes('/languages/')).map(r=>new URL(r.name).pathname)
 return {data,timing,dictionaries}
}