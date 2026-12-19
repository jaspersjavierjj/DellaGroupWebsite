module.exports=async({watch,local,run,call,wait,size,results,save,out,browser})=>{
 console.log(out)
 const http=require('http')
 const blocked=[]
 watch(({method,params})=>{if(method==='Network.loadingFailed'&&params.type==='Document')blocked.push(params.errorText)})
 const parent=http.createServer((req,res)=>{
 res.setHeader('Content-Type','text/html')
 res.end('<iframe src="'+local+'"></iframe>')
 })
 await new Promise(ok=>parent.listen(0,'127.0.0.1',ok))
 try{
 await call('Page.navigate',{url:'http://127.0.0.1:'+parent.address().port+'/'})
 await wait(1800)
 const tree=(await call('Page.getFrameTree')).frameTree
 results.push({blocked,frame:tree.childFrames?.map(x=>x.frame.url.split('?')[0])});save()
 }finally{parent.close()}
 await size(1440,900)
 await call('Network.setBypassServiceWorker',{bypass:false})
 for(const page of ['','pages/WARCOM.html','pages/TrustedBy.html','pages/Engagement.html','pages/Contact.html','pages/Tsps.html','pages/Big_One.html?article=army-quartermaster']){
 await call('Page.navigate',{url:local+page});await wait(2500)
 if(!page){
 await run("localStorage.setItem('della_language','invalid');true")
 await call('Page.reload');await wait(2200)
 }
 const r=await run('('+inspect.toString()+')('+JSON.stringify(page)+')')
 results.push({page,browser,...r});save()
 console.log(page,r.lang,r.marker,r.play)
 }
}
async function inspect(page){
 const sleep=n=>new Promise(r=>setTimeout(r,n))
 const v=document.querySelector('video')
 if(v){v.scrollIntoView({block:'center',behavior:'instant'});await sleep(800)}
 const r={lang:document.documentElement.lang,play:v?.currentTime,sw:!!(await navigator.serviceWorker.getRegistration()),overflow:document.documentElement.scrollWidth-innerWidth,globe:!!window.Globe}
 if(page==='pages/Engagement.html')r.archiveLimit=document.querySelector('.engagement-search input').maxLength
 if(page)return r
 document.querySelector('.hero-placeholder').dispatchEvent(new Event('contextmenu',{bubbles:true,cancelable:true}))
 const res=await fetch('/index.html')
 r.headers=Object.fromEntries([...res.headers].filter(([k])=>/policy|^x-/.test(k)))
 r.denied=await Promise.all(['/docs/','/tests/','/assets/','/tools/phase03/headers.cjs'].map(async p=>(await fetch(p)).status))
 document.querySelector('.search-link').click()
 const input=document.querySelector('#siteSearchInput')
 const marker='<della-check>Prüfung ñ</della-check>'
 input.value=marker;input.dispatchEvent(new Event('input',{bubbles:true}));await sleep(400)
 r.searchText=document.body.textContent.includes(marker)
 r.limit=input.maxLength
 input.value='x'.repeat(500);input.dispatchEvent(new Event('input',{bubbles:true}));await sleep(400)
 r.bounded=!document.body.textContent.includes('x'.repeat(257))
 input.value='TSPS';input.dispatchEvent(new Event('input',{bubbles:true}));await sleep(400)
 r.link=document.querySelector('.site-search-result')?.pathname
 document.querySelector('.site-search-close').click()
 document.querySelector('.help-launch').click()
 const chat=document.querySelector('#help-panel input')
 const submit=value=>{chat.value=value;chat.form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}
 submit('  ');submit(marker);submit('duplicate')
 r.pending=document.querySelectorAll('.help-question').length
 await sleep(3100)
 r.marker=!document.querySelector('della-check')&&document.querySelector('.help-question')?.textContent===marker
 r.timerDone=document.querySelector('.help-typing').hidden
 submit('x'.repeat(1201))
 r.afterLong=document.querySelectorAll('.help-question').length
 await window.dellaLanguage.setLanguage('es');await sleep(500)
 r.translated=document.documentElement.lang
 await window.dellaLanguage.setLanguage('en')
 r.linksSafe=[...document.querySelectorAll('#help-panel a')].every(a=>a.origin===location.origin||['mailto:','tel:'].includes(a.protocol))
 r.cached=(await Promise.all((await caches.keys()).map(async name=>[name,(await (await caches.open(name)).keys()).map(k=>new URL(k.url).pathname).filter(p=>!p.startsWith('/assets/'))])))
 const script=document.createElement('script')
 script.textContent='window.dellaLocalPolicyCheck=true'
 document.head.append(script)
 r.inlineRan=!!window.dellaLocalPolicyCheck
 await sleep(350)
 return r
}