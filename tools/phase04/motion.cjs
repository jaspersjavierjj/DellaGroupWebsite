module.exports=async({call,run,wait,size,local,results,save,browser})=>{
 await size(1440,900)
 for(const value of ['reduce','no-preference']){
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]})
 await call('Page.navigate',{url:local});await wait(2400)
 const row=await run('('+test.toString()+')()')
 results.push({browser,value,...row});save();console.log(row)
 }
}
async function test(){
 const q=s=>document.querySelector(s),wait=t=>new Promise(ok=>setTimeout(ok,t))
 const trigger=q('.navbar .language-trigger')
 trigger.click()
 trigger.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))
 const option=document.activeElement.closest('.language-list')!=null
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 const focus=document.activeElement===trigger
 q('.search-link').click();await wait(500)
 const search=document.activeElement===q('#siteSearchInput')
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await wait(500)
 const closed=!document.body.classList.contains('site-search-open')
 const card=q('.unit-card')
 card.dispatchEvent(new MouseEvent('mouseenter'))
 await wait(75)
 const timer=!!card.querySelector('p')?.scrambleInterval
 card.dispatchEvent(new MouseEvent('mouseleave'))
 const footer=q('footer')
 dellaSmoothScrollTo(footer)
 await wait(100)
 const early=scrollY
 await wait(1600)
 return {option,focus,search,closed,timer,early,end:scrollY}
}