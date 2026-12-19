const fs=require('fs')
module.exports=async({run,call,wait,out,local,save,results})=>{
 await call('Page.navigate',{url:local+'assets/css/footer.css'});await wait(350)
 const a=await run("("+compare.toString()+")()")
 fs.writeFileSync(out+'/hero.jpg',Buffer.from(a.jpeg.split(',')[1],'base64'))
 delete a.jpeg;results.push(a);console.log(a);save()
}
async function compare(){
 const vs=await Promise.all(['DellaGroup_Corporation','DellaGroup_Corporation(1)'].map(async n=>{
 const v=document.createElement('video');v.muted=true
 await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(Error(n));v.src='/assets/video/'+n+'.mp4'})
 return v}))
 const c=document.createElement('canvas'),sheet=document.createElement('canvas')
 c.width=1280;c.height=720;sheet.width=800;sheet.height=900
 const g=c.getContext('2d',{willReadFrequently:true}),d=sheet.getContext('2d'),samples=[]
 for(const [i,t] of [1,3.4,6.3,9].entries()){
 let previous
 for(const [j,v] of vs.entries()){
 await new Promise(r=>{v.onseeked=r;v.currentTime=t})
 g.drawImage(v,0,0);d.drawImage(v,j*400,i*225,400,225)
 const b=g.getImageData(0,0,1280,720).data
 if(previous){
 let sum=0,sq=0,n=0
 for(let k=0;k<b.length;k++)if(k%4!==3){const diff=b[k]-previous[k];sum+=Math.abs(diff);sq+=diff*diff;n++}
 samples.push({t,mae:sum/n,psnr:10*Math.log10(65025*n/sq)})
 }
 previous=b
 }
 }
 const codecs={}
 for(const codec of ['avc1.640020','vp09.00.31.08'])codecs[codec]=(await VideoEncoder.isConfigSupported({codec,width:1280,height:720,bitrate:3500000,framerate:30})).supported
 return {samples,codecs,jpeg:sheet.toDataURL('image/jpeg',.96),durations:vs.map(v=>v.duration)}
}
