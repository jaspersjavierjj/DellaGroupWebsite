const fs=require('fs')
module.exports=async({run,call,allow,local,wait,results,save,out,size})=>{
 await size(1440,900)
 await call('Page.navigate',{url:local+'assets/css/footer.css'});await wait(300)
 console.log(out)
 await call('Network.setCacheDisabled',{cacheDisabled:false})
 for(const p of [...allow].filter(p=>p.endsWith('.html'))){
 const rows=await run('('+probe.toString()+')('+JSON.stringify('/'+p)+')')
 results.push({p,rows})
 if(results.length%10===0)save()
 }
 save()
 for(const p of [...allow].filter(p=>p.endsWith('.mp4'))){
 const r=await run('('+video.toString()+')('+JSON.stringify('/'+p)+')')
 fs.writeFileSync(out+'/'+p.split('/').pop()+'.jpg',Buffer.from(r.jpg.split(',')[1],'base64'));delete r.jpg
 results.push({p,...r});save();console.log(p,r.seek)
 }
}
async function probe(p){
 const source=await (await fetch(p)).text()
 const html=source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link[^>]+https?:[^>]+>/gi,'').replace(/<video\b[^>]*>/gi,s=>s.replace('autoplay','').replace('preload="auto"','preload="none"')).replace(/<head[^>]*>/i,s=>s+'<base href="'+p+'">')
 const wrap=document.createElement('iframe')
 wrap.style='border:0;position:absolute;left:0;top:0'
 document.body.append(wrap)
 const results=[]
 for(const [w,h] of [[1440,900],[390,844]]){
 wrap.width=w;wrap.height=h
 await new Promise(r=>{wrap.onload=r;wrap.srcdoc=html})
 const doc=wrap.contentDocument
 const elements=[...doc.querySelectorAll('img,video')]
 await Promise.all([...doc.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))
 for(const el of elements){
 const r=el.getBoundingClientRect()
 for(const src of [el.currentSrc||el.querySelector('source')?.src,el.poster].filter(Boolean)){
 results.push([decodeURIComponent(new URL(src).pathname.slice(1)),w,Math.round(r.width),Math.round(r.height),r.width&&r.height?(r.top<h&&r.bottom>0?'initial':'below'):'hidden',wrap.contentWindow.getComputedStyle(el).objectFit])
 }
 }
 }
 wrap.remove();return results
}
async function video(p){
 const v=document.createElement('video');v.muted=true
 await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error(p));v.src=p})
 const c=document.createElement('canvas');c.width=900;c.height=169
 const g=c.getContext('2d'),seek=[]
 for(const [i,t] of [1,v.duration*.52,v.duration-.24].entries()){
 await new Promise(r=>{v.onseeked=r;v.currentTime=t})
 await new Promise(r=>setTimeout(r,250))
 g.drawImage(v,i*300,0,300,169);seek.push(v.currentTime)
 }
 return {duration:v.duration,w:v.videoWidth,h:v.videoHeight,seek,jpg:c.toDataURL('image/jpeg',.96)}
}
