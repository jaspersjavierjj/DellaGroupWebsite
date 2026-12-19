const fs=require('fs')
function headers(p) {
 const globe=p==='pages/TrustedBy.html'
 return {
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'strict-origin-when-cross-origin',
 'X-Frame-Options':'SAMEORIGIN',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':[
 "default-src 'none'", "script-src 'self'"+(globe?" https://cdn.jsdelivr.net/npm/":""),
 "script-src-attr 'none'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
 "font-src 'self' https://fonts.gstatic.com", "img-src 'self'", "media-src 'self'",
 "connect-src 'self'"+(globe?' https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/main/countries.geojson':''),
 "frame-src 'none'", "frame-ancestors 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "worker-src 'self'"
 ].join('; ')
 }
}
function serve(req,res,p,out){
 if(p==='__local_report'&&req.method==='POST'){
 let data=''
 req.on('data',b=>{if(data.length<16384)data+=b})
 req.on('end',()=>{try{
 const r=JSON.parse(data)['csp-report']
 const target=r['blocked-uri']||''
 fs.appendFileSync(out+'/reports.jsonl',JSON.stringify({page:new URL(r['document-uri']).pathname,directive:r['effective-directive'],blocked:target.startsWith('http')?new URL(target).origin:target.split(':')[0].slice(0,30),line:r['line-number'],disposition:r.disposition})+'\n')
 }catch{}res.writeHead(204);res.end()})
 return true
 }
 for(let [key,value] of Object.entries(headers(p))){
 if(key==='Content-Security-Policy'){
 if(!p.endsWith('.html')&&p!=='sw.js')continue
 if(process.env.DELLA_SECURITY==='report')key+='-Report-Only'
 value+='; report-uri /__local_report'
 }
 res.setHeader(key,value)
 }
}
module.exports={serve,headers}