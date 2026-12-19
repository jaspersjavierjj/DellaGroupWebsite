const fs=require('fs'),{walk,valid,hash}=require('./policy.cjs')
const assertDir=p=>{const st=fs.lstatSync(p);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe directory '+p)}
assertDir('.phase-01')
const root='.phase-01/'+fs.readdirSync('.phase-01').filter(s=>/^\d{4}-[\dT-]+Z$/.test(s)).sort().pop()
assertDir(root)
const dir=root+(fs.existsSync(root+'/candidate')?'/candidate':'/public')
assertDir(dir)
const {compact,version}=require('../phase04/compact.cjs')
const m=JSON.parse(fs.readFileSync(root+'/manifest.json'))
const allow=fs.readFileSync(__dirname+'/public.txt','utf8').trim().split(/\r?\n/)
const actual=walk(dir),lookup=new Map(actual.map(p=>[p.toLowerCase(),p]))
const errors=new Set(),warnings=new Set(),seen=new Map()
const fail=s=>errors.add(s)
if(lookup.size!==actual.length)fail('Case collision')
if(m.files.length!==allow.length||m.stats.count!==allow.length)fail('Manifest count mismatch')
const required=['index.html','sw.js',...'language i18n website-knowledge website-search assistant assistant-replies common search security cache'.split(' ').map(n=>'assets/js/'+n+'.js'),...'en de es fil de.content es.content fil.content'.split(' ').map(n=>'assets/languages/'+n+'.json')]
for(const p of new Set([...required,...allow]))if(!actual.includes(p))fail('Missing '+p)
for(const p of actual){
 if(!valid(p)||!allow.includes(p)){fail('Prohibited/unlisted '+p);continue}
 const b=fs.readFileSync(dir+'/'+p),dig=hash(b),row=m.files.find(f=>f.path===p)
 if(!fs.existsSync(p)||fs.lstatSync(p).isSymbolicLink()){fail('Unsafe source '+p);continue}
 const src=fs.readFileSync(p)
 if(!row||m.parserVersion!==version||row.sourceHash!==hash(src)||row.sourceBytes!==src.length||row.sha256!==dig||row.bytes!==b.length||!compact(p,src).equals(b))fail('Source or manifest mismatch '+p)
 if(!b.length)fail('Empty '+p)
 if(seen.has(dig))warnings.add('Duplicate '+p+' = '+seen.get(dig))
 seen.set(dig,p)
 if(b.subarray(0,2).toString()==='PK'||b.subarray(0,4).toString('hex')==='1f8b0800')fail('Archive signature '+p)
 if(p.endsWith('.mp4')&&b.toString('ascii',4,8)!=='ftyp')fail('Incorrect MP4 signature '+p)
 if(p.endsWith('.jpg')&&b.toString('hex',0,3)!=='ffd8ff')fail('Incorrect JPEG signature '+p)
 if(p.endsWith('.png')&&b.toString('hex',0,8)!=='89504e470d0a1a0a')fail('Incorrect PNG signature '+p)
 if(p.endsWith('.webp')&&b.toString('ascii',8,12)!=='WEBP')fail('Incorrect WebP signature '+p)
 if(!/\.(html|js|css|json)$/.test(p))continue
 for(const s of new Set([src.toString('utf8'),b.toString('utf8')])){
 if(/(?:github_pat_[a-z0-9_]{35,}|gh[pousr]_[a-z0-9]{36}|AIza[\w-]{35}|sk_live_[a-z0-9]{16,}|authorization\s*:\s*Bearer\s+[a-z0-9_.-]{20,})/i.test(s))fail('Credential review '+p)
 if(/-----BEGIN [^-]*PRIVATE KEY|AKIA[A-Z0-9]{16}|(?:password|api[_-]?key|secret|token)["']?\s*[:=]\s*["'][^"']{6}|(?:postgres|mongodb|mysql):\/\/|internal use only|strictly confidential/i.test(s))fail('Confidentiality review '+p)
 if(p.endsWith('.json')){try{const x=JSON.parse(s);if(!Object.keys(x).length||p.endsWith('.content.json')&&(!Array.isArray(x.rows)||!Array.isArray(x.terms)))throw Error()}catch{fail('Invalid dictionary '+p)}}
 function ref(v){
 v=v.trim()
 if(!v||/^(#|mailto:|tel:|data:|blob:)/i.test(v))return
 if(v.includes('\\')||/%(?![a-f0-9]{2})/i.test(v)||/^https?:[^/]/i.test(v)){fail('Malformed '+p+' -> '+v.split('?')[0]);return}
 try{
 const u=new URL(v,'https://della-group.com/'+p)
 if(!/^https?:$/.test(u.protocol))throw Error()
 if(!['della-group.com','www.della-group.com'].includes(u.hostname))return
 let target=decodeURIComponent(u.pathname.slice(1))||'index.html'
 if(actual.includes(target))return
 const match=lookup.get(target.toLowerCase())
 fail((match?'Case mismatch':'Missing target')+' '+p+' -> '+target+(match?' expected '+match:''))
 }catch{fail('Malformed URL in '+p)}
 }
 if(p.endsWith('.html')){
 if(/<script\b(?![^>]*\bsrc\s*=)[^>]*>\s*[^<]|<[^>]+\son[a-z]+\s*=/i.test(s.replace(/<!--[\s\S]*?-->/g,'')))fail('Inline script review '+p)
 const markup=s.replace(/<!--[\s\S]*?-->/g,'')
 for(const a of markup.matchAll(/\b(src|href|poster|data-src|srcset|action)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)){
 const value=a[2]??a[3]??a[4]
 if(a[1].toLowerCase()==='srcset')value.split(',').forEach(x=>ref(x.trim().split(/\s/)[0]))
 else ref(value)
 }
 }
 if(/\.(html|css)$/.test(p))for(const a of s.matchAll(/url\(\s*["']?([^"')]+(?:\([^)]*\)[^"')]*)?)["']?\s*\)/gi))ref(a[1])
 if(p.endsWith('.js')){
 for(const a of s.matchAll(/["'](\/?(?:assets|pages)\/[^"'$\r\n]+?\.(?:html|webp|mp4|jpg|png|js|json|css))(?:[?#][^"']*)?["']/gi))ref('/'+a[1].replace(/^\//,''))
 if(p==='sw.js'){
 const core=s.match(/CORE_FILES\s*=\s*\[([\s\S]*?)\]/)
 if(!core)fail('Review worker dependencies')
 else for(const a of core[1].matchAll(/["']([^"']+)["']/g))ref(a[1])
 }
 }
}
}
const report={tested:new Date().toISOString(),status:errors.size?'BLOCKED':'PASS',errors:[...errors],warnings:[...warnings]}
fs.writeFileSync(root+'/validation.json',JSON.stringify(report,null,2))
console.log(root,report.status,errors.size,'errors',warnings.size,'warnings',report.errors.slice(0,8))
if(errors.size)process.exitCode=1
else if(dir.endsWith('/candidate'))fs.renameSync(dir,root+'/public')
