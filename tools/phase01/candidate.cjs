// Read-only checks against the isolated build. Never navigate to customer endpoints.
const fs=require('fs')
module.exports=async ({root,local,browser,call,run,shot,wait,size,widths,results,save,watch})=>{
 const log={root,browser,errors:[],failed:[],externalFailures:0,canceled:0}
 results.push(log)
 const requests=new Map()
 watch(({method,params:p})=>{
 if(method==='Runtime.exceptionThrown')log.errors.push(p.exceptionDetails.text)
 if(method==='Runtime.consoleAPICalled'&&p.type==='error')log.errors.push('console.error')
 if(method==='Network.requestWillBeSent')requests.set(p.requestId,p.request.url)
 if(method==='Network.responseReceived'&&p.response.status>=400){
 if(p.response.url.startsWith(local))log.failed.push([new URL(p.response.url).pathname,p.response.status])
 else log.externalFailures++
 }
 if(method==='Network.loadingFailed'){
 const u=requests.get(p.requestId)
 if(p.canceled)log.canceled++
 else if(u?.startsWith(local))log.failed.push([new URL(u).pathname,p.errorText])
 else log.externalFailures++
 }
 })
 await call('Runtime.enable')
 await call('Network.setBypassServiceWorker',{bypass:false})
 async function visit(p){
 const r=await call('Page.navigate',{url:local+p})
 if(r.errorText)throw Error(r.errorText)
 for(let i=0;i<60;i++){
 await wait(100)
 if(await run("location.href==="+JSON.stringify(local+p)+"&&document.readyState==='complete'"))break
 }
 await wait(450)
 }
 async function tap(selector){
 const [x,y]=await run("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");e.scrollIntoView({block:'nearest',behavior:'instant'});const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
 await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await wait(500)
 }
 if(process.env.DELLA_VISUAL==='1'){
 // Recreate the Phase 1A desktop sequence, including below-fold reveals.
 await size(1440,900)
 await visit('');await wait(2500)
 await run("document.querySelector('video').pause();document.querySelector('video').currentTime=1")
 await run("scrollTo(0,document.body.scrollHeight)");await wait(1100)
 await shot('local-1440-footer')
 await run("scrollTo(0,0)");await wait(950)
 await run("document.querySelector('.help-launch').click()");await wait(400)
 await run("(()=>{const i=document.querySelector('#help-panel input');i.value='quotation';i.form.requestSubmit()})()")
 await shot('local-1440-typing');await wait(3100)
 await shot('local-1440-followup')
 results.push(await run("[scrollY, ...Array.from(document.querySelectorAll('.help-options button'),e=>e.textContent)]"))
 save();return
 }
 for(const [w,h] of widths){
 const rec={w,h,products:[],other:[]};results.push(rec)
 await size(w,h)
 await call('Emulation.setTouchEmulationEnabled',{enabled:w<1000})
 await call('Storage.clearDataForOrigin',{origin:local,storageTypes:'local_storage'})
 await visit('')
 await wait(2000)
 rec.home=await run("[document.readyState,document.documentElement.scrollWidth-innerWidth,document.querySelector('video').currentTime,document.getAnimations().length,navigator.serviceWorker.controller!==null]")
 await run("document.querySelector('video').pause();document.querySelector('video').currentTime=1")
 await shot('local-'+w+'-home')
 if(w<1000){
 await tap('.mobile-menu-btn')
 await tap('.mobile-menu-panel .language-trigger')
 rec.menu=await run("(()=>{const p=document.querySelector('.mobile-menu-panel'),l=p.querySelector('.language-list'),r=l.getBoundingClientRect();return [p.classList.contains('active'),!l.hidden,r.left,r.right,r.bottom,p.scrollWidth-p.clientWidth,l.querySelectorAll('button').length]})()")
 await shot('local-'+w+'-language')
 await tap('.mobile-menu-panel button[value=es]')
 rec.selection=await run("document.documentElement.lang")
 await visit('')
 rec.persistence=await run("document.documentElement.lang")
 await run("window.dellaLanguage.setLanguage('en')")
 await wait(500)
 }
 rec.search=await run("(()=>{document.querySelector('.search-link').click();const i=document.querySelector('#siteSearchInput');i.value='TSPS';i.dispatchEvent(new Event('input',{bubbles:true}));const href=document.querySelector('.site-search-result')?.pathname;document.querySelector('.site-search-close').click();return [href,!document.body.classList.contains('site-search-open')]})()")
 await wait(400)
 await run("(()=>{document.querySelector('.help-launch').click();const i=document.querySelector('#help-panel input');i.value='quotation';i.form.requestSubmit()})()")
 rec.typing=await run("!document.querySelector('.help-typing').hidden")
 await shot('local-'+w+'-typing');await wait(2900)
 rec.options=await run("[...document.querySelectorAll('.help-options button')].map(x=>x.textContent)")
 await shot('local-'+w+'-followup')
 save()
 for(const page of ['Dfhs','Dfsu','Ifus','Mpps','Ofrs','Piac','Rdss','Tsps']){
 await visit('pages/'+page+'.html')
 const row=await run("("+checkVideo.toString()+")()")
 rec.products.push({page,...row})
 await shot(w+'-'+page)
 }
 for(const page of ['EHRT','Meterx','Contact','Big_One.html?article=army-quartermaster','Big_One.html?article=army-artillery']){
 await visit('pages/'+page+(page.includes('?')?'':'.html'))
 const article=page.startsWith('Big')
 if(article)await wait(1100)
 await run("document.querySelector('#articleGallery,img[src$=\"cone.webp\"],img[src$=\"cone.png\"],a[href^=\"tel:\"]')?.scrollIntoView({block:'center',behavior:'instant'})")
 await wait(450)
 const r=await run("({overflow:document.documentElement.scrollWidth-innerWidth,bad:[...document.images].filter(i=>i.currentSrc&&i.complete&&!i.naturalWidth).map(i=>new URL(i.currentSrc).pathname),main:document.querySelector('#articleImageMain')?.naturalWidth,cone:document.querySelector('img[src$=\"cone.webp\"],img[src$=\"cone.png\"]')?.naturalWidth,phone:document.querySelectorAll('a[href^=\"tel:\"]').length,emails:document.querySelectorAll('a[href^=\"mailto:\"]').length,forms:document.querySelectorAll('form:not(#help-panel form)').length,footer:document.querySelectorAll('footer a[href]').length})")
 if(page.includes('quartermaster')){
 const before=await run("document.querySelector('#articleImageMain').src")
 await run("document.querySelector('#articleGalleryNext').click()");await wait(850)
 r.galleryChanged=before!==await run("document.querySelector('#articleImageMain').src")
 }
 rec.other.push({page,...r})
 if(page!=='Contact')await shot(w+'-'+page.split('=').pop())
 }
 save();console.log(w,rec.menu,rec.search,rec.options)
 }
 for(const [w,h] of [[1440,900],[390,844]]){
 await size(w,h);await visit('')
 await wait(1300)
 await run(fs.readFileSync('tests/assistant.qa.js','utf8'))
 results.push({qa:JSON.parse(await run('document.title'))});save()
 }
 console.log(JSON.stringify(log).slice(0,400))
}
async function checkVideo(){
 const video=document.querySelector('video')
 video.scrollIntoView({block:'center',behavior:'instant'})
 const poster=new Image();poster.src=video.poster
 await poster.decode()
 const before=video.currentTime
 await new Promise(r=>setTimeout(r,800))
 const advanced=video.currentTime>before
 const result={advanced,paused:video.paused,ready:video.readyState,video:[video.videoWidth,video.videoHeight],poster:[poster.width,poster.height],overflow:document.documentElement.scrollWidth-innerWidth}
 if(video.readyState>=2){video.pause();video.currentTime=1}
 return result
}
