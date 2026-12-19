const fs=require('fs'),path=require('path'),{read,mux}=require('./mp4.cjs')
module.exports=async({mode,allow,out,local,call,run,save,wait,results})=>{
 console.log(out)
 await call('Page.navigate',{url:local+'assets/css/footer.css'});await wait(400)
 const hero=mode==='hero'
 for(const p of hero?['assets/video/DellaGroup_Corporation.mp4']:[...allow].filter(p=>p.includes('/tier')&&p.endsWith('.mp4')).reverse()){
 const source=fs.readFileSync(p),m=read(source)
 const name=path.basename(p)
 const params={src:'/'+p,...m.info,samples:m.samples,description:[...m.description],rate:hero?2310000:Math.round(m.info.kbps*620)}
 const code='('+transcode.toString()+')('+JSON.stringify(params)+')'
 await run('window.finished=null;window.problem=null;'+code+'.then(r=>window.finished=r).catch(e=>window.problem=e.message);true')
 for(let i=0;i<360&&!await run('!!(window.finished||window.problem)');i++)await wait(500)
 const error=await run('window.problem');if(error)throw Error(error)
 const res=await run('window.finished')
 const data=Buffer.from(res.payload,'base64');let pos=0
 const frames=res.lengths.map((n,i)=>({key:res.keys.includes(i),presentation:res.order[i],data:data.subarray(pos,pos+=n)}))
 const target=mux(m,frames,Buffer.from(res.description))
 fs.writeFileSync(out+'/'+name,target)
 fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(res.preview.split(',')[1],'base64'))
 const row={p,source:source.length,bytes:target.length,keys:res.keys,info:m.info,psnr:res.psnr,rate:params.rate,frames:frames.length}
 console.log(name,target.length,res.psnr);results.push(row);save()
 }
}
async function transcode({src,samples,description,codec,width,height,rate,fps}){
 const input=new Uint8Array(await (await fetch(src)).arrayBuffer())
 const frames=[],keys=[],order=[],test=new Map()
 const config={codec,width,height,framerate:fps,bitrate:rate,latencyMode:'quality',hardwareAcceleration:'prefer-software',avc:{format:'avc'}}
 let desc,bad,idx=0
 const error=e=>{bad=e}
 const enc=new VideoEncoder({error,output:(c,m)=>{
 if(c.type==='key')keys.push(frames.length)
 if(m.decoderConfig?.description)desc=new Uint8Array(m.decoderConfig.description)
 order.push(Math.round(c.timestamp*fps/1e6))
 const data=new Uint8Array(c.byteLength);c.copyTo(data);frames.push(data)
 }})
 enc.configure(config)
 const dec=new VideoDecoder({error,output:f=>{
 if((samples.length===240?[24,82,151,190,216]:[24,96,168,240,312]).includes(idx))test.set(f.timestamp,f.clone())
 enc.encode(f,{keyFrame:idx++%48===0});f.close()
 }})
 dec.configure({codec,description:new Uint8Array(description)})
 const drain=async d=>{while(d.decodeQueueSize>12||enc.encodeQueueSize>16){if(bad)throw bad;await new Promise(r=>setTimeout(r,4))}}
 for(const [start,n,t,key] of samples){
 await drain(dec)
 dec.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:t,data:input.subarray(start,start+n)}))
 }
 await dec.flush();await enc.flush();dec.close();enc.close()
 if(bad)throw bad
 if(order.length!==samples.length||new Set(order).size!==samples.length||Math.min(...order)!==0||Math.max(...order)!==samples.length-1)throw Error('Timestamp mismatch '+order.slice(0,10)+' tail '+order.slice(-5))
 const small=document.createElement('canvas'),canvas=document.createElement('canvas')
 small.width=800;small.height=5*225;canvas.width=width;canvas.height=height
 const g=canvas.getContext('2d',{willReadFrequently:true}),d=small.getContext('2d')
 const psnr=[]
 const check=new VideoDecoder({error,output:f=>{
 const a=test.get(f.timestamp)
 if(a){
 g.drawImage(a,0,0);const x=g.getImageData(0,0,width,height).data
 d.drawImage(a,0,psnr.length*225,400,225)
 g.drawImage(f,0,0);const y=g.getImageData(0,0,width,height).data
 d.drawImage(f,400,psnr.length*225,400,225);a.close()
 let sum=0
 for(let i=0;i<x.length;i++)sum+=(x[i]-y[i])**2
 psnr.push(+(10*Math.log10(65025*width*height*3/sum)).toFixed(2))
 }
 f.close()
 }})
 check.configure({codec:desc?('avc1.'+[...desc.slice(1,4)].map(v=>v.toString(16).padStart(2,'0')).join('')):codec,description:desc})
 for(const [i,data] of frames.entries()){
 while(check.decodeQueueSize>16)await new Promise(r=>setTimeout(r,4))
 check.decode(new EncodedVideoChunk({type:keys.includes(i)?'key':'delta',timestamp:Math.round(order[i]*1e6/fps),data}))
 }
 await check.flush();check.close()
 if(bad||psnr.length!==5)throw bad||Error('Missing comparisons')
 const payload=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob(frames))})
 return {psnr,keys,order,description:[...desc],lengths:frames.map(b=>b.length),payload,preview:small.toDataURL('image/jpeg',.96)}
}
