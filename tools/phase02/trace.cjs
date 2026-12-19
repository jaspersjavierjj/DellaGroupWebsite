module.exports=async({mode,local,browser,call,run,wait,size,results,save,watch,out})=>{
 console.log(out)
 await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+init.toString()+')()'})
 let map,origin
 watch(({method,params:p})=>{
 if(!map||!method?.startsWith('Network.')||!p.timestamp)return
 if(method==='Network.requestWillBeSent'&&p.request.url.startsWith('http')){
 if(p.type==='Document')origin=p.timestamp
 map.set(p.requestId,{path:new URL(p.request.url).pathname,priority:p.request.initialPriority,range:p.request.headers.Range,type:p.type,start:Math.round((p.timestamp-origin)*1000),events:[]})
 }
 const r=map.get(p.requestId);if(!r)return
 const t=Math.round((p.timestamp-origin)*1000)
 if(method==='Network.responseReceived')Object.assign(r,{status:p.response.status,mime:p.response.mimeType,contentRange:p.response.headers['Content-Range'],cache:p.response.fromDiskCache,type:p.type})
 if(method==='Network.dataReceived'&&p.encodedDataLength)r.events.push([t,p.encodedDataLength])
 if(method==='Network.loadingFinished'){r.total=p.encodedDataLength;r.end=t}
 if(method==='Network.loadingFailed'){r.failed=p.canceled?'cancel':p.errorText;r.end=t}
 })
 const phase3=['measure3','baseline3'].includes(mode)
 const repeat=process.env.DELLA_TSPS_REPEAT==='1'
 const homeOnly=process.env.DELLA_HOME_ONLY==='1'
 const survey=process.env.DELLA_SURVEY==='1'
 for(const [w,h,slow] of phase3?[[1440,900,false],[390,844,false]]:repeat?[[390,844,false]]:homeOnly?[[1440,900,false],[390,844,false],[768,1024,false],[320,568,false]]:survey?[[1440,900,false],[390,844,false]]:[[1440,900,false],[390,844,false],[390,844,true]]){
 await size(w,h)
 await call('Emulation.setCPUThrottlingRate',{rate:slow?4:1})
 await call('Network.emulateNetworkConditions',{offline:false,latency:slow?80:0,downloadThroughput:slow?750000:-1,uploadThroughput:slow?250000:-1})
 for(let trial=1;trial<=(repeat?5:survey?1:3);trial++){
 for(const page of repeat?['Tsps']:homeOnly?['Home']:survey?['Dfhs','Dfsu','Ifus','Mpps','Ofrs','Piac','Rdss','Tsps','Tier3']:['Home','Dfhs','Tsps']){
 for(const cache of (survey||homeOnly||repeat||phase3)?['cold']:['cold','warm']){
 await call('Page.navigate',{url:'about:blank'});await wait(80)
 if(cache==='cold')await call('Network.clearBrowserCache')
 await call('Network.setCacheDisabled',{cacheDisabled:false})
 map=new Map()
 await call('Page.navigate',{url:local+(page==='Home'?'':'pages/'+page+'.html')})
 const windowMs=slow?5000:2000
 await wait(Math.max(0,windowMs-await run('performance.now()')))
 const first=await run('('+snapshot.toString()+')()')
 await run("document.querySelector('video')?.scrollIntoView({behavior:'instant',block:'center'})")
 if(!survey&&!homeOnly)await wait(repeat?3000:slow?4200:1250)
 const last=await run('('+snapshot.toString()+')()')
 const rr=[...map.values()];map=null
 const interactions=phase3&&page==='Home'?await run('('+interact.toString()+')()'):undefined
 const video=r=>r.path.endsWith('.mp4')
 const sum=(t,filter=()=>true)=>t==null?null:rr.filter(filter).reduce((n,r)=>n+(r.end<=t&&r.total!=null?r.total:r.events.reduce((s,[at,b])=>s+(at<=t?b:0),0)),0)
 results.push({interactions,mode,browser,w,slow,trial,page,cache,windowMs,first,last,nav:sum(first.dom),atLCP:sum(first.lcp),initial:sum(windowMs),images:sum(windowMs,r=>r.type==='Image'),media:sum(windowMs,video),oneSec:last.clock>=1&&last.play!=null?sum(last.play+1000,video):null,final:sum(last.now),failed:rr.filter(r=>r.status>=400||r.failed&&r.failed!=='cancel').map(r=>r.path),cancel:rr.filter(r=>r.failed==='cancel').length,pending:rr.filter(r=>r.end==null).length,requests:rr.length,clips:rr.filter(video),resources:homeOnly?rr.filter(r=>r.failed||r.type==="Image"):undefined})
 save()
 }
 }
 console.log(mode,w,slow,trial,results.length)
 }
 }
}
function init(){
 new PerformanceObserver(l=>{for(const e of l.getEntries())window.target=[e.element?.tagName,e.element?.className,e.url?.split('?')[0],e.loadTime,e.renderTime]}).observe({type:'largest-contentful-paint',buffered:true})
 document.addEventListener('playing',()=>window.play??=performance.now(),true)
 document.addEventListener('loadeddata',()=>window.loaded??=performance.now(),true)
}
function snapshot(){
 const v=document.querySelector('video')
 return {now:performance.now(),dom:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd||null,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.lcp,target:window.target,cls:window.shifts,play:window.play,loaded:window.loaded,clock:v?.currentTime,top:v?.getBoundingClientRect().top,buffer:v?.buffered.length?v.buffered.end(0):0,overflow:document.documentElement.scrollWidth-innerWidth}
}
async function interact(){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function time(fn,ready){
 const t=performance.now()
 fn()
 while(!ready()&&performance.now()-t<4500)await pause(10)
 return ready()?Math.round(performance.now()-t):null
 }
 const q=s=>document.querySelector(s)
 q('.search-link').click()
 const input=q('#siteSearchInput')
 const search=await time(()=>{input.value='TSPS';input.dispatchEvent(new Event('input',{bubbles:true}))},()=>q('.site-search-result')?.pathname==='/pages/Tsps.html')
 q('.site-search-close').click()
 q('.help-launch').click()
 const chat=q('#help-panel input')
 const typing=await time(()=>{chat.value='quotation';chat.form.requestSubmit()},()=>!q('.help-typing').hidden)
 const answer=await time(()=>{},()=>q('.help-typing').hidden)
 const language=await time(()=>window.dellaLanguage.setLanguage('es'),()=>document.documentElement.lang==='es'&&window.dellaI18n.getCurrentLanguage()==='es')
 window.dellaLanguage.setLanguage('en')
 await pause(200)
 return {search,typing,answer,language}
}
