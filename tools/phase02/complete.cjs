// Private loopback-only transfer and seek test.
module.exports=async({local,call,run,wait,results,save,out,size,browser,allow})=>{
 console.log(out)
 await size(390,844)
 await call('Page.navigate',{url:local+'assets/css/footer.css'});await wait(450)
 if(process.env.DELLA_SINGLE==='1'){
   for(const [w,h] of [[1440,900],[390,844]]){
     await size(w,h)
     for(const i of (w===1440?[0,1]:[0,1,3,5])){
       await call('Network.clearBrowserCache')
       const clips=await run('('+complete.toString()+')('+i+')')
       results.push({w,h,browser,single:true,clips});save()
       console.log(w,clips[0].url,clips[0].dropped,clips[0].frames)
     }
   }
   return
 }
 for(const p of [...allow].filter(p=>p.endsWith('.mp4'))){
 const result=await run('('+seek.toString()+')('+JSON.stringify('/'+p)+')')
 results.push({p,browser,...result});save()
 }
 for(const [w,h] of [[1440,900],[390,844]]){
 await size(w,h)
 for(let trial=1;trial<=3;trial++){
 await call('Network.clearBrowserCache')
 const clips=await run('('+complete.toString()+')()')
 results.push({w,h,trial,clips});save()
 console.log(w,trial,clips.map(c=>c.bytes))
 }
 }
}
async function seek(p){
 const range=await fetch(p,{headers:{Range:'bytes=100-199'}})
 const bytes=(await range.arrayBuffer()).byteLength
 const v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.loop=true;v.style.width='90vw';document.body.append(v)
 await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no;v.src=p})
 const times=[]
 for(const t of [1,v.duration/2,v.duration-.25]){
 await new Promise((ok,no)=>{v.onseeked=ok;v.onerror=no;v.currentTime=t});times.push(v.currentTime)
 }
 await v.play()
 await new Promise(r=>setTimeout(r,750))
 const result={status:range.status,range:range.headers.get('content-range'),mime:range.headers.get('content-type'),bytes,times,width:v.videoWidth,height:v.videoHeight,loop:v.currentTime>0&&v.currentTime<2,clock:v.currentTime,duration:v.duration}
 v.pause();v.remove();return result
}
async function complete(index){
 performance.clearResourceTimings()
 const sources=['video/DellaGroup_Corporation','video/DellaGroup_Corporation-web','images/img/tier/tier1/DFHS','images/img/tier/tier1/DFHS-web','images/img/tier/tier2/TSPS','images/img/tier/tier2/TSPS-web']
 const clips=await Promise.all((index==null?sources:[sources[index]]).map(async name=>{
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.style.width=index==null?'30vw':'95vw'
 document.body.append(v)
 v.src='/assets/'+name+'.mp4'
 await new Promise((ok,no)=>{v.onended=ok;v.onerror=no;v.play().catch(no)})
 const q=v.getVideoPlaybackQuality()
 v.remove()
 return {url:v.src,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,seconds:v.currentTime}
 }))
 await new Promise(r=>setTimeout(r,250))
 return clips.map(c=>{const entries=performance.getEntriesByName(c.url)
 return {...c,url:new URL(c.url).pathname,bytes:entries.reduce((s,r)=>s+r.transferSize,0),requests:entries.length}})
}