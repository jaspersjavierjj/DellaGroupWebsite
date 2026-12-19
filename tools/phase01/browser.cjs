// One descriptive pass per viewport. No interaction with production forms.
const fs=require('fs'),path=require('path'),http=require('http'),{spawn}=require('child_process')
const wait=n=>new Promise(r=>setTimeout(r,n))
// Evaluated in the loopback browser. Read the original track without altering it.
async function asyncFrame(src){
 const v=document.createElement('video'),c=document.createElement('canvas')
 v.muted=true
 await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('Cannot decode '+src));v.src=src})
 c.width=v.videoWidth;c.height=v.videoHeight
 const ctx=c.getContext('2d',{willReadFrequently:true})
 let best
 for(const time of [3,5,7,9,11]){
 await new Promise(ok=>{v.onseeked=ok;v.currentTime=time})
 ctx.drawImage(v,0,0)
 const px=ctx.getImageData(0,0,c.width,c.height).data
 let sum=0,sq=0,n=0
 for(let i=0;i<px.length;i+=124){const l=(px[i]+px[i+1]+px[i+2])/3;sum+=l;sq+=l*l;n++}
 const spread=Math.sqrt(sq/n-(sum/n)**2)
 if(!best||spread>best.spread)best={time,spread,url:c.toDataURL('image/webp',0.92)}
 }
 return best
}
const phaseB=process.env.DELLA_PHASE_B==='1'
const mode=process.env.DELLA_MEDIA_RUN
const refine=process.env.DELLA_REFINE==='1'
const security=process.env.DELLA_SECURITY
const phase4=process.env.DELLA_FOUR
const out=(phase4?'docs/phase-04/evidence/'+phase4+'-'+mode+'-':process.env.DELLA_TEST_FOLDER==='phase03'?'docs/phase-03/evidence/fixture-'+mode+'-':security?'docs/phase-03/evidence/'+security+'-'+mode+'-':mode?(refine?'docs/phase-02b/evidence/':'docs/phase-02/evidence/')+mode+'-':phaseB?'docs/phase-01b/evidence/':'docs/phase-01/evidence/')+new Date().toISOString().replace(/[:.]/g,'-')
const root=phase4==='before'?'.phase-01/2026-12-19T01-45-30-837Z/candidate/':phase4==='original'?'.phase-01/2026-12-18T05-58-53-911Z/candidate/':mode==='baseline3'?'.phase-01/2026-12-18T05-58-53-911Z/candidate/':mode==='traceA'?'.phase-01/2026-12-18T05-35-54-516Z/candidate/':(mode==='before'||mode==='trace1')?'.phase-01/2026-12-18T01-50-04-331Z/candidate/':phaseB&&process.env.DELLA_CANDIDATE==='1'?'.phase-01/'+fs.readdirSync('.phase-01').filter(n=>/^\d{4}-[\dT-]+Z$/.test(n)).sort().pop()+'/candidate/':''
fs.mkdirSync(out,{recursive:true})
const profile=fs.mkdtempSync(path.join(process.env.TEMP,'della-phase1-'))
const chrome=spawn(process.env.ProgramFiles+'\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--remote-debugging-port=0','--no-first-run','--disable-background-networking','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'})
const allow=new Set(fs.readFileSync(__dirname+'/public.txt','utf8').trim().split(/\r?\n/))
if(mode==='complete'&&!root){
 for(const p of ['assets/video/DellaGroup_Corporation.mp4','assets/video/DellaGroup_Corporation(1).mp4','assets/images/img/tier/tier1/DFHS.mp4','assets/images/img/tier/tier2/TSPS.mp4'])allow.add(p)
}
if(mode==='inspect'&&!root)allow.add('assets/video/DellaGroup_Corporation(1).mp4')
if(mode==='playback'&&!root)for(const name of ['tier1/DFHS','tier2/TSPS'])allow.add('assets/images/img/tier/'+name+'.mp4')
if(mode==='before'||mode==='traceA'||mode==='trace1')for(const row of JSON.parse(fs.readFileSync(root+'../manifest.json')).files)allow.add(row.path)
const fixture=process.env.DELLA_FIXTURE==='1'
// The existing development QA fixture exercises every source page. Its CSS
// dependencies must never be added to the release list to satisfy this test.
const publicPaths=new Set(allow)
if(fixture&&(!root||phase4))for(const p of ['assets/css/poseidon.css','assets/css/gunflash.css'])allow.add(p)
if(fixture)for(const p of ['tests/i18n.html','tests/i18n.qa.js','tests/i18n-audit.js','pages/alt.html','pages/Poseidon.html','pages/GunFlash.html','pages/GlobalTest.html'])allow.add(p)
const server=http.createServer((req,res)=>{
 let p
 try{p=decodeURIComponent(req.url.split('?')[0].slice(1))||'index.html'}catch{}
 if(security&&require('../phase03/headers.cjs').serve(req,res,p,out))return
 const file=fixture&&phase4&&!publicPaths.has(p)?p:root+p
 if(!allow.has(p)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4'}
 res.setHeader('Content-Type',mime[p.split('.').pop()]+'')
 const length=fs.statSync(file).size
 if(mode)res.setHeader('Cache-Control',p.endsWith('.html')?'no-cache':'max-age=600')
 const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 if(range){
 const start=Number(range[1]),end=Math.min(Number(range[2]||length-1),length-1)
 if(start>end){res.writeHead(416);return res.end()}
 res.writeHead(206,{'Content-Length':end-start+1,'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+length})
 return fs.createReadStream(file,{start,end}).pipe(res)
 }
 res.setHeader('Content-Length',length)
 fs.createReadStream(file).pipe(res)
})
let ws,id=0,call
const results=[],pending=new Map()
const save=()=>fs.writeFileSync(out+'/runs.json',JSON.stringify(results,null,2))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const local='http://127.0.0.1:'+server.address().port+'/'
 const file=profile+'/DevToolsActivePort'
 for(let i=0;i<100&&!fs.existsSync(file);i++)await wait(150)
 const port=Number(fs.readFileSync(file,'utf8').split('\n')[0])
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl)
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 let sizes={},types={},requests=0,finished=0
 ws.onmessage=e=>{
 const {id,method,params:p,result,error}=JSON.parse(e.data)
 if(pending.has(id)){pending.get(id)(result,error);pending.delete(id)}
 if(method==='Network.requestWillBeSent'){requests++;types[p.requestId]=p.type}
 if(method==='Network.loadingFinished'){finished++;const k=types[p.requestId]||'Other';sizes[k]=(sizes[k]||0)+p.encodedDataLength}
 }
 call=(method,params={})=>new Promise((r,j)=>{
 const key=++id,t=setTimeout(()=>j(Error('Timeout '+method)),security&&method==='Runtime.evaluate'?120000:30000)
 pending.set(key,(a,b)=>{clearTimeout(t);b?j(Error(b.message)):r(a)})
 ws.send(JSON.stringify({id:key,method,params}))
 })
 const run=async expression=>{
 const v=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||'evaluation')
 return v.result.value
 }
 const shot=async name=>{await wait(400);fs.writeFileSync(out+'/'+name+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))}
 const browser=(await call('Browser.getVersion')).product
 await call('Page.enable');await call('Network.enable')
 await call('Network.setCacheDisabled',{cacheDisabled:true})
 await call('Network.setBypassServiceWorker',{bypass:true})
 await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.lcp=null;window.shifts=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>window.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.shifts+=e.value})).observe({type:'layout-shift',buffered:true})"})
 const size=async(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<800})
 const widths=[[1440,900],[768,1024],[390,844],[320,568]]
 if(phase4&&mode==='motion'){await require('../phase04/motion.cjs')({call,run,wait,size,local,results,save,browser});return}
 if(phase4&&['lab','profile','recheck'].includes(mode)){
 await require('../phase04/lab.cjs')({phase4,mode,local,browser,call,run,wait,size,results,save,out,watch:handler=>ws.addEventListener('message',e=>handler(JSON.parse(e.data)))})
 return
 }
 if(security&&mode==='assertions'){
 for(const [w,h] of [[1440,900],[390,844]]){
 await size(w,h);await call('Page.navigate',{url:local});await wait(2600)
 await run(fs.readFileSync('tests/assistant.qa.js','utf8'))
 const qa=JSON.parse(await run('document.title'))
 results.push({browser,qa});save();console.log(w,qa.checks,qa.count)
 if(qa.count)throw Error('Assistant checks failed')
 }
 return
 }
 if(mode==='baseline3'||mode==='measure3'){await require('../phase02/trace.cjs')({mode,local,browser,call,run,wait,size,results,save,out,watch:handler=>ws.addEventListener('message',e=>handler(JSON.parse(e.data)))});return}
 if(security&&mode==='controls'){await require('../phase03/controls.cjs')({watch:handler=>ws.addEventListener('message',e=>handler(JSON.parse(e.data))),local,run,call,wait,size,results,save,out,browser});return}
 if(['before','after','inspect','images','encode','layout','density','playback','hero','trace1','traceA','traceB','complete'].includes(mode)){
 await require('../phase02/'+(mode.startsWith('trace')?'trace':mode==='before'||mode==='after'?'bench':mode)+'.cjs')({out,mode,root,allow,local,browser,call,run,shot,wait,size,widths,results,save,watch:handler=>ws.addEventListener('message',e=>handler(JSON.parse(e.data)))})
 return
 }
 if((root||phase4==='dev')&&process.env.DELLA_CHECK==='1'){
 await require('./candidate.cjs')({root,local,browser,call,run,shot,wait,size,widths,results,save,
 watch:handler=>ws.addEventListener('message',e=>handler(JSON.parse(e.data)))})
 return
 }
 if(phaseB&&process.env.DELLA_MEDIA==='1'){
 await size(390,844)
 await call('Page.navigate',{url:local});await wait(2500)
 const bounds="document.querySelector('.mobile-menu-panel .language-list').getBoundingClientRect().toJSON()"
 results.push(await run("document.querySelector('.mobile-menu-btn').click();document.querySelector('.mobile-menu-panel .language-trigger').click();"+bounds))
 await wait(550);results.push(await run(bounds));save()
 for(const name of ['Dfhs','Dfsu','Ifus','Mpps','Ofrs','Piac','Rdss','Tsps']){
 const html=fs.readFileSync('pages/'+name+'.html','utf8')
 const src=html.match(/src="(\/[^"]+\.mp4)"/)[1],poster=html.match(/poster="(\/[^"]+\.webp)"/)[1]
 if(!allow.has(src.slice(1))||poster!='/assets/images/img/product/'+name.toLowerCase()+'/'+name.toLowerCase()+'-poster.webp')throw Error('Unexpected paths')
 const frame=await run('('+asyncFrame.toString()+')('+JSON.stringify(src)+')')
 const data=Buffer.from(frame.url.split(',')[1],'base64')
 if(data.toString('ascii',8,12)!=='WEBP'||frame.spread<25)throw Error('Review '+src)
 fs.mkdirSync(path.dirname(poster.slice(1)),{recursive:true})
 fs.writeFileSync(poster.slice(1),data,{flag:'wx'})
 results.push({src,poster,seconds:frame.time,bytes:data.length});save()
 console.log(name,frame.time,data.length)
 }
 return
 }
 if(process.env.DELLA_NAV==='1'){
 await call('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('tests/language.qa.js','utf8')})
 for(const [w,h] of widths){
 await call('Storage.clearDataForOrigin',{origin:local,storageTypes:'local_storage'})
 await size(w,h)
 await call('Page.navigate',{url:local});await wait(5000)
 const record={w,h,browser,at:new Date().toISOString(),title:await run('document.title')}
 if(phaseB)await shot('nav-'+w)
 record.slider=await run("(()=>{const s=document.querySelector('.delivers-slider'),before=s.innerHTML;s.querySelector('.next').click();return new Promise(r=>setTimeout(()=>r(before!==s.innerHTML),800))})()")
 results.push(record);console.log(JSON.stringify(record));save()
 }
 return
 }
 if(process.env.DELLA_SMOKE==='1'){
 await call('Network.setBypassServiceWorker',{bypass:false})
 await size(1440,900)
 await call('Page.navigate',{url:local});await wait(4000)
 const checks={browser,at:new Date().toISOString()}
 results.push(checks)
 checks.company=await run("(()=>{const n=document.querySelector('.company-link').closest('.nav-item');n.dispatchEvent(new MouseEvent('mouseenter'));return n.classList.contains('dropdown-open')})()")
 await wait(600);await shot('company')
 checks.links=await run("[...document.querySelectorAll('footer a[href]')].map(a=>a.pathname).filter(p=>p.endsWith('.html'))")
 checks.media=await run("[document.querySelector('video')?.currentTime,document.getAnimations().length]")
 await size(390,844);await wait(700)
 checks.mobile=await run("(()=>{document.querySelector('.mobile-menu-btn').click();document.querySelector('.mobile-company summary').click();return [document.querySelector('.mobile-menu-panel').classList.contains('active'),document.querySelector('.mobile-company').open]})()")
 await shot('mobile-company')
 checks.lang=await run("(()=>{document.querySelector('.mobile-menu-panel .language-trigger').click();document.querySelector('.mobile-menu-panel button[value=es]').click();return new Promise(r=>setTimeout(()=>r(document.documentElement.lang),1200))})()")
 await call('Page.navigate',{url:local+'pages/Tsps.html'});await wait(3500)
 checks.product=await run("[document.documentElement.lang,document.querySelector('video')?.currentTime,document.querySelector('video')?.paused,!!navigator.serviceWorker.controller]")
 await run("document.querySelector('video')?.scrollIntoView({block:'center'})");await wait(900);await shot('local-product')
 save()
 await call('Page.navigate',{url:local});await wait(2600)
 await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
 await call('Page.navigate',{url:local+'pages/Tsps.html'});await wait(2000)
 checks.offline=await run("[location.protocol,document.title,!!document.querySelector('video'),performance.getEntriesByType('navigation')[0]?.workerStart]")
 console.log(JSON.stringify(checks));return
 }
 if(fixture){
 await size(1440,900)
 await call('Page.navigate',{url:local+'tests/i18n.html'})
 for(let i=0;i<(phase4?420:180);i++){
 await wait(1000)
 const status=await run("document.title")
 if(status.includes('failures')){
 const summary=await run("document.querySelector('#report').textContent.slice(0,1200)")
 results.push({browser,status,summary});console.log(status);return
 }
 }
 throw Error('i18n test timed out')
 }
 for(const [w,h] of [[1440,900],[390,844]]){
 await size(w,h)
 for(const page of ['','About','Industrial','Healthcare','Infrastructure','Defense','Tsps','Contact']){
 const url='https://della-group.com/'+(page?'pages/'+page+'.html':'')
 await call('Page.navigate',{url:'about:blank'});await wait(200)
 requests=finished=0;sizes={};types={}
 const at=new Date().toISOString()
 await call('Page.navigate',{url});await wait(5000)
 const data=await run("({url:location.href,title:document.title,state:document.readyState,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.lcp,shiftSum:window.shifts,ttfb:performance.getEntriesByType('navigation')[0].responseStart,version:[...document.scripts].find(s=>s.src.includes('/index.js'))?.src})")
 results.push({url,at,browser,w,h,requests,finished,sizes,bytes:Object.values(sizes).reduce((a,b)=>a+b,0),data});save()
 console.log(w,page||'home',data.state,requests)
 if(['','About','Tsps'].includes(page))await shot('live-'+w+'-'+(page||'home'))
 if(page==='Tsps'){await run("document.querySelector('video')?.scrollIntoView({block:'center'})");await wait(900);await shot('live-'+w+'-video')}
 }
 }
 if(process.env.DELLA_LAB_ONLY==='1')return
 await call('Network.setBypassServiceWorker',{bypass:false})
 for(const [w,h] of [[1440,900],[390,844],[768,1024],[320,568]]){
 await size(w,h);await call('Page.navigate',{url:local});await wait(3500)
 const rec={local:true,w,h,browser,at:new Date().toISOString(),checks:{}}
 results.push(rec)
 const click=async s=>run("(()=>{const b=[...document.querySelectorAll("+JSON.stringify(s)+")].find(x=>x.getClientRects().length);if(!b)return false;b.click();return true})()")
 const snap=async name=>shot('local-'+w+'-'+name)
 await run("document.querySelectorAll('video').forEach(v=>{v.pause();v.currentTime=1})")
 await snap('home')
 rec.checks.registration=await run("navigator.serviceWorker.getRegistration().then(r=>!!r?.active)")
 if(w<800){rec.checks.menuClick=await click('.mobile-menu-btn');await wait(500);await snap('menu')}
 rec.checks.languageClick=await click('.language-trigger')
 await snap('language')
 await click('.language-trigger')
 if(w<800)await click('.mobile-menu-btn')
 if(w===1440){
 await click('.search-link');await wait(400)
 for(const q of ['Fortis','TSPS']){
 rec.checks[q]=await run("(()=>{const i=document.querySelector('#siteSearchInput');if(!i)return null;i.value='"+q+"';i.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('.site-search-result')?.pathname})()")
 }
 await snap('search');await click('.site-search-close')
 await run('scrollTo(0,document.body.scrollHeight)');await wait(800);await snap('footer')
 await run('scrollTo(0,0)');await wait(800)
 }
 await click('.help-launch');await snap('assistant')
 rec.checks.ask=await run("(()=>{const i=document.querySelector('#help-panel input');if(!i)return false;i.value='quotation';i.form.requestSubmit();return !document.querySelector('.help-typing').hidden})()")
 await snap('typing');await wait(3100);await snap('followup')
 rec.checks.options=await run("[...document.querySelectorAll('.help-options button')].map(x=>x.textContent)")
 save()
 if(w===1440||w===390){
 await call('Page.navigate',{url:local});await wait(2300)
 try{await run(fs.readFileSync('tests/assistant.qa.js','utf8'));rec.qa=JSON.parse(await run('document.title'))}catch(e){rec.qaError=e.message.slice(0,130)}
 save()
 }
 }
 console.log(out)
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{save();server.close();if(ws?.readyState===1)ws.send(JSON.stringify({id:++id,method:'Browser.close'}));ws?.close();setTimeout(()=>{if(chrome.exitCode===null)chrome.kill()},2000).unref()})
