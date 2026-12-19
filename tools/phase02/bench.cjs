module.exports=async({out,mode,root,local,browser,call,run,shot,wait,size,widths,results,save,watch})=>{
 const pages=['','About','Industrial','Healthcare','Infrastructure','Defense','Tsps','Contact','Big_One.html?article=army-quartermaster','Dfhs','Tier3']
 const meta={out,root,browser,mode};console.log(meta)
 await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+init.toString()+')()'})
 let requests=new Map(),failures=[],track=false
 watch(({method,params:p})=>{
 if(!track||!method?.startsWith('Network.'))return
 if(method==='Network.requestWillBeSent'&&p.request.url.startsWith('http'))requests.set(p.requestId,{path:new URL(p.request.url).pathname,type:p.type,n:0})
 const r=requests.get(p.requestId);if(!r)return
 if(method==='Network.responseReceived'){r.type=p.type;if(p.response.status>=400)failures.push(r.path)}
 if(method==='Network.dataReceived')r.n+=p.encodedDataLength||0
 if(method==='Network.loadingFinished')r.n=p.encodedDataLength
 if(method==='Network.loadingFailed'&&!p.canceled)failures.push(r.path)
 })
 function snapshot(){
 const totals={requests:requests.size,bytes:0,Image:0,Media:0}
 for(const r of requests.values()){totals.bytes+=r.n;totals[r.type]=(totals[r.type]||0)+r.n}
 return totals
 }
 for(const [w,h] of [widths[0],widths[2],widths[1],widths[3]]){
 await size(w,h)
 for(const condition of (w===390?['normal','constrained']:['normal'])){
 const slow=condition==='constrained'
 await call('Emulation.setCPUThrottlingRate',{rate:slow?4:1})
 await call('Network.emulateNetworkConditions',{offline:false,latency:slow?80:0,downloadThroughput:slow?750000:-1,uploadThroughput:slow?250000:-1})
 for(let trial=1;trial<=(w===390||w===1440?3:1);trial++){
 for(const page of (slow?['','Tsps']:pages)){
 for(const cache of (page===''&&!slow?['cold','warm']:['cold'])){
 await call('Page.navigate',{url:'about:blank'});await wait(60)
 if(cache==='cold')await call('Network.clearBrowserCache')
 await call('Network.setCacheDisabled',{cacheDisabled:false})
 requests=new Map();failures=[];track=true
 const url=local+(page?'pages/'+page+(page.includes('?')?'':'.html'):'')
 const at=new Date().toISOString()
 await call('Page.navigate',{url})
 await wait(slow?5000:2000)
 const initial=snapshot()
 const perf=await run("({state:document.readyState,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.lcp,cls:window.labCLS,overflow:document.documentElement.scrollWidth-innerWidth})")
 await run("document.querySelector('video,#articleGallery')?.scrollIntoView({behavior:'instant',block:'center'})")
 await wait(slow?3000:1100)
 const final=snapshot()
 const media=await run("({startup:window.firstPlaying,clock:document.querySelector('video')?.currentTime,images:[...document.images].filter(i=>i.currentSrc).map(i=>[new URL(i.currentSrc).pathname,i.clientWidth,i.clientHeight,Math.round(i.getBoundingClientRect().top+scrollY)])})")
 track=false
 results.push({...meta,w,h,trial,page:page||'Home',condition,cache,at,initial,perf,final,media,failures,assets:[...requests.values()].filter(x=>['Media','Image'].includes(x.type))})
 save()
 }
 }
 console.log(mode,w,condition,trial,results.length)
 }
 }
 }
}
function init(){
 window.labCLS=0
 let first=-Infinity,last=-Infinity,sum=0
 new PerformanceObserver(l=>{for(const x of l.getEntries()){
 if(x.hadRecentInput)continue
 if(x.startTime-last>=1000||x.startTime-first>=5000){first=x.startTime;sum=0}
 last=x.startTime;sum+=x.value;window.labCLS=Math.max(window.labCLS,sum)
 }}).observe({type:'layout-shift',buffered:true})
 document.addEventListener('playing',()=>{window.firstPlaying??=performance.now()},true)
}
