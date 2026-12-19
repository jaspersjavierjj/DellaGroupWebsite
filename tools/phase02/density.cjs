module.exports=async({local,call,run,shot,wait,results,save,out,browser})=>{
 console.log(out)
 for(const [width,height,dpr] of [[1440,900,1],[768,1024,1],[390,844,2],[320,568,3]]){
 await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:dpr,mobile:width<1000})
 for(const p of ['pages/EHRT.html','','pages/Defense.html','pages/Big_One.html?article=army-quartermaster']){
 await call('Page.navigate',{url:local+p});await wait(1600)
 const sel=p.includes('EHRT')?'img[src$="cone.webp"]':p.includes('Big_One')?'#articleGallery':p?'.sector-img':'.delivers-slider'
 await run("document.querySelector("+JSON.stringify(sel)+")?.scrollIntoView({block:'center',behavior:'instant'})")
 await wait(800)
 const check=await run("({overflow:document.documentElement.scrollWidth-innerWidth,bad:[...document.images].filter(i=>!i.naturalWidth&&i.complete&&i.currentSrc).map(i=>i.currentSrc),images:[...document.images].filter(i=>i.currentSrc).map(i=>[new URL(i.currentSrc).pathname,i.naturalWidth,i.clientWidth]),transferred:performance.getEntriesByType('resource').filter(r=>r.initiatorType==='img'&&r.transferSize).map(r=>new URL(r.name).pathname)})")
 results.push({browser,width,height,dpr,p,...check})
 await shot(width+'-'+(p.split('/').pop().split('.')[0]||'slider'));save()
 }
 }
}
