module.exports=async ctx=>{
 const {phase4,mode,local,browser,call,run,wait,size,results,save,out,watch}=ctx
 console.log(out)
 await call('Performance.enable')
 await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+instrument.toString()+')()'})
 if(mode==='profile')return require('./profile.cjs')(ctx)
 let net
 watch(({method,params:p})=>{
 if(!net||!method?.startsWith('Network.'))return
 if(method==='Network.requestWillBeSent'&&p.request.url.startsWith('http')){
 const u=new URL(p.request.url)
 net.set(p.requestId,{path:u.pathname,host:u.hostname,type:p.type,bytes:0})
 }
 const r=net.get(p.requestId);if(!r)return
 if(method==='Network.responseReceived'){r.type=p.type;r.status=p.response.status;r.mime=p.response.mimeType}
 if(method==='Network.dataReceived')r.bytes+=p.encodedDataLength||0
 if(method==='Network.loadingFinished')r.bytes=p.encodedDataLength
 if(method==='Network.loadingFailed'){r.cancel=p.canceled;r.error=!p.canceled}
 })
 const metrics=async()=>Object.fromEntries((await call('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]))
 const subset=mode==='recheck'||['original','dev','repeat'].includes(phase4)
 const pages=mode==='recheck'?['Home']:subset?['Home','Dfhs','Tsps']:['Home','Industrial','Healthcare','Infrastructure','Defense','Tier1','Tier3','Dfhs','Tsps','Big_One','About']
 for(const [w,h,slow] of [[1440,900,false],[390,844,false],[768,1024,false],[320,568,false],[390,844,true]]){
 if(subset&&(slow||![1440,390].includes(w)))continue
 await size(w,h)
 await call('Emulation.setCPUThrottlingRate',{rate:slow?4:1})
 await call('Network.emulateNetworkConditions',{offline:false,latency:slow?80:0,downloadThroughput:slow?750000:-1,uploadThroughput:slow?250000:-1})
 for(let trial=1;trial<=([1440,390].includes(w)?3:1);trial++){
 for(const page of (slow?['Home','Tsps']:pages)){
 for(const cache of page==='Home'&&!slow&&[1440,390].includes(w)?['cold','warm']:['cold']){
 await call('Page.navigate',{url:'about:blank'});await wait(60)
 if(cache==='cold')await call('Network.clearBrowserCache')
 await call('Network.setCacheDisabled',{cacheDisabled:false})
 const pre=await metrics()
 net=new Map()
 await call('Page.navigate',{url:local+(page==='Home'?'':'pages/'+page+'.html'+(page==='Big_One'?'?article=army-quartermaster':''))})
 await wait(Math.max(0,(slow?5000:2000)-await run('performance.now()')))
 const info=await run('('+sample.toString()+')()')
 const post=await metrics(),items=[...net.values()];net=null
 const row={phase4,browser,w,h,slow,trial,page,cache,...info,requests:items.length,failed:items.filter(r=>r.error||r.status>=400).map(r=>r.path),cancel:items.filter(r=>r.cancel).length}
 for(const key of ['ScriptDuration','V8CompileDuration','RecalcStyleDuration','LayoutDuration','TaskDuration']){
 if(Number.isFinite(post[key])&&post[key]>=pre[key])row[key]=Math.round((post[key]-pre[key])*10000)/10
 }
 for(const key of ['Script','Stylesheet','Font','Media','Total'])row[key]=items.reduce((s,r)=>s+(key==='Total'||r.type===key?r.bytes:0),0)
 row.fonts=items.filter(r=>r.type==='Font')
 results.push(row);save()
 }
 }
 console.log(w,slow,trial,results.length)
 }
 }
}
function instrument(){
 window.tasks=[]
 new PerformanceObserver(l=>{for(const e of l.getEntries())tasks.push(e.duration)}).observe({type:'longtask',buffered:true})
 window.addEventListener('della:translationsready',()=>window.translated??=performance.now())
 document.addEventListener('playing',()=>window.play??=performance.now(),true)
 new PerformanceObserver(l=>{for(const e of l.getEntries())window.largest=e.element?.className}).observe({type:'largest-contentful-paint',buffered:true})
}
function sample(){
 return {at:performance.now(),fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.lcp,element:window.largest,cls:window.shifts,tasks:window.tasks?.length,longMs:window.tasks?.reduce((s,x)=>s+x,0),nodes:document.getElementsByTagName('*').length,translation:window.translated,playing:window.play,overflow:document.documentElement.scrollWidth-innerWidth}
}