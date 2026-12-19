module.exports=async({local,browser,out,run,call,size,wait,results,save})=>{
 console.log(out)
 for(const [w,h] of [[1440,900],[390,844]]){
 await size(w,h)
 for(let trial=1;trial<=3;trial++){
 await call('Page.navigate',{url:local+'assets/css/footer.css'})
 await wait(400)
 const data=await run('('+play.toString()+')()')
 results.push({w,h,browser,trial,data});save()
 console.log(w,trial,data.map(x=>x.bytes))
 }
 }
}
async function play(){
 const clips=await Promise.all(['tier1/DFHS','tier2/TSPS'].flatMap(n=>['','-web'].map(async suffix=>{
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.style.width='40vw'
 document.body.append(v)
 v.src='/assets/images/img/tier/'+n+suffix+'.mp4'
 await new Promise((r,j)=>{v.onended=r;v.onerror=()=>j(Error(n));v.play().catch(j)})
 const q=v.getVideoPlaybackQuality()
 return {src:v.src,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,seconds:v.currentTime}
 })))
 await new Promise(r=>setTimeout(r,200))
 return clips.map(c=>{
 const e=performance.getEntriesByName(c.src)
 return {...c,src:new URL(c.src).pathname,bytes:e.reduce((a,r)=>a+r.transferSize,0),encoded:e.reduce((a,r)=>a+r.encodedBodySize,0),requests:e.length}
 })
}
