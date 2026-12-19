const fs=require('fs'),path=require('path')
module.exports=async({allow,local,out,call,run,wait,results,save})=>{
 await call('Page.navigate',{url:local+'assets/css/footer.css'});await wait(400)
 console.log(out)
 for(const p of allow){
 if(process.env.DELLA_CONE==='1'&&!p.endsWith('/cone.png'))continue
 if(p.includes('DELLADEFENSE1')||p.endsWith('/infrastructure4.webp'))continue
 const article=p.includes('/Office-of-the-Army/')
 const slider=/\/(infrastructure[49]|operationsupport|Water1|Defense2|DELLADEFENSE1|industrial2)\.webp$/.test(p)
 const tier=/\/(TIER1|Front_Tier2\(2\)|TIER3\(1\))\.webp$/.test(p)
 if(!(article||slider||tier||p.endsWith('/cone.png')))continue
 for(const width of p.endsWith('/cone.png')?[0]:article?[0,768]:tier?[576]:[p.includes('industrial2')?1024:768]){
 const r=await run('('+convert.toString()+')('+JSON.stringify('/'+p)+','+width+')')
 if(r.error){console.log(p,r.error);continue}
 const name=path.parse(p).name+(width?'-'+width:'')+'.webp'
 const data=Buffer.from(r.url.split(',')[1],'base64')
 if(data.toString('ascii',8,12)!=='WEBP')throw Error('format')
 const bytes=fs.statSync(p).size
 fs.writeFileSync(out+'/'+name,data)
 fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(r.preview.split(',')[1],'base64'))
 results.push({p,name,bytes,size:data.length,w:r.w,h:r.h,source:r.source,psnr:r.psnr,quality:r.q})
 console.log(name,data.length,r.psnr)
 save()
 }
 }
}
async function convert(src,width){
 const img=new Image();img.src=src;await img.decode()
 const c=document.createElement('canvas'),w=c.width=width||img.width,h=c.height=Math.round(img.height*w/img.width)
 if(w>img.width)return {error:'no upscale'}
 const g=c.getContext('2d',{willReadFrequently:true})
 g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h)
 const original=g.getImageData(0,0,w,h).data
 if(original.some((v,i)=>i%4===3&&v!==255))return {error:'alpha'}
 const proof=document.createElement('canvas');proof.width=800;proof.height=260
 const d=proof.getContext('2d')
 function proofAt(x){d.drawImage(c,Math.floor(w/2)-200,Math.floor(h/2)-130,400,260,x,0,400,260)}
 proofAt(0)
 const q=width?.92:.95
 const url=c.toDataURL('image/webp',q),check=new Image();check.src=url;await check.decode()
 g.drawImage(check,0,0);proofAt(400)
 const output=g.getImageData(0,0,w,h).data
 let sq=0
 for(let i=0;i<original.length;i++)sq+=(output[i]-original[i])**2
 return {url,w,h,q,source:[img.width,img.height],psnr:+(10*Math.log10(65025*3*w*h/sq)).toFixed(2),preview:proof.toDataURL('image/jpeg',.98)}
}
