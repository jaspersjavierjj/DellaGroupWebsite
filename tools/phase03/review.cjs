// Aggregate local review. Never record matching secret values or literal user input.
const fs=require('fs'),path=require('path')
const out='docs/phase-03/',root='.phase-01/'+fs.readdirSync('.phase-01').filter(n=>/^\d{4}-[\dT-]+Z$/.test(n)).sort().pop()+'/'
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p))
const manifest=json(root+'manifest.json'),baseline='.phase-01/2026-12-18T05-58-53-911Z/'
const old=json(baseline+'manifest.json'),validation=json(root+'validation.json')
const oldValidation=json(baseline+'validation.json')
const stats={root,files:manifest.files.length,unchangedErrors:JSON.stringify(validation.errors.sort())===JSON.stringify(oldValidation.errors.sort()),unchangedWarning:JSON.stringify(validation.warnings)===JSON.stringify(oldValidation.warnings),changed:manifest.files.filter(x=>!old.files.some(y=>x.path===y.path&&x.sha256===y.sha256)).map(x=>x.path),formats:{},origin:{},text:0,dev:0,scanned:0,flags:[],special:[],styleAttrs:0,styleTags:0}
function walk(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.posix.join(dir,entry.name)
 if(['.git','.phase-01','dist','docs/phase-03/evidence'].includes(p)||entry.isSymbolicLink())continue
 if(entry.isDirectory()){walk(p);continue}
 stats.dev++
 if(/\.(?:zip|gz|tar|log|key|env|map|pem|pfx|sql|bak|old|7z|rar)$/i.test(p))stats.special.push(p)
 if(/\.(?:png|webp|jpe?g|mp4|zip|7z|gz|rar)$/i.test(p))continue
 stats.scanned++
 if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[A-Z0-9]{16}|github_pat_[a-z0-9_]{35,}|gh[pousr]_[a-z0-9]{36}|AIza[\w-]{35}|sk_live_[a-z0-9]{16,}|(?:password|api[_-]?key|secret|token)["']?\s*[:=]\s*["'][^"']{6}/i.test(read(p)))stats.flags.push(p)
 }
}
walk('.')
const lines=['path,line,category']
const patterns={html:/innerHTML|outerHTML|insertAdjacentHTML|document\.write/,execution:/\beval\(|new Function\(|createElement\(["']script/,input:/<input|<textarea|<form\b|URLSearchParams|location\.(hash|search)/i,storage:/\b(localStorage|sessionStorage|indexedDB)\b|document\.cookie|caches\./,request:/\bfetch\(|\.register\(/,inline:/<script\b(?![^>]*\bsrc=)[^>]*>\s*[^<\s]|\son\w+=/i,style:/\sstyle=|<style\b/i,insecure:/http:\/\//,embed:/<iframe|<object\b|<embed\b/i}
for(const {path:p} of manifest.files){
 const ext=path.extname(p)
 stats.formats[ext]=(stats.formats[ext]||0)+1
 if(!/\.(html|js|json|css)$/.test(p))continue
 stats.text++
 const s=read(root+'candidate/'+p)
 for(const [i,l] of s.split('\n').entries())for(const [key,re] of Object.entries(patterns))if(re.test(l))lines.push(p+','+(i+1)+','+key)
 for(const m of s.matchAll(/https?:\/\/[\w.:-]+/g)){const list=stats.origin[m[0]]??=[];if(!list.includes(p))list.push(p)}
 stats.styleAttrs+=(s.match(/\sstyle\s*=/gi)||[]).length
 stats.styleTags+=(s.match(/<style\b/gi)||[]).length
}
fs.writeFileSync(out+'RESOURCE_LOCATIONS.csv',lines.join('\n')+'\n')
fs.writeFileSync(out+'evidence/inventory.json',JSON.stringify(stats,null,2))
console.log({...stats,origin:Object.fromEntries(Object.entries(stats.origin).map(([k,v])=>[k,v.length])),flags:stats.flags.length,special:stats.special.length})
