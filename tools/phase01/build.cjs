const fs=require('fs'),{execFileSync}=require('child_process')
const {valid,walk,hash}=require('./policy.cjs')
const {compact,version}=require('../phase04/compact.cjs')
const allow=fs.readFileSync(__dirname+'/public.txt','utf8').trim().split(/\r?\n/)
if(!allow.every(valid)||new Set(allow.map(s=>s.toLowerCase())).size!==allow.length)throw Error('Forbidden or colliding allowlist entry')
const git=fs.existsSync('C:/Program Files/Git/cmd/git.exe')?'C:/Program Files/Git/cmd/git.exe':'git'
const head=execFileSync(git,['rev-parse','HEAD'],{encoding:'utf8'}).trim()
const inventory=walk('.'),source=new Set(inventory)
const missing=allow.filter(p=>!source.has(p))
if(missing.length)throw Error('Missing or mis-cased source: '+missing.join(', '))
const stamp=new Date().toISOString(),id=stamp.replace(/[:.]/g,'-')
if(!fs.existsSync('.phase-01'))fs.mkdirSync('.phase-01')
if(fs.lstatSync('.phase-01').isSymbolicLink())throw Error('Unsafe output')
const root='.phase-01/'+id
fs.mkdirSync(root);fs.mkdirSync(root+'/candidate')
const files=[],excluded=[]
for(const p of inventory){
 const bytes=fs.statSync(p).size
 if(!allow.includes(p)){
 const reason=/\.zip$/i.test(p)?'historical archive':/^pages\//.test(p)?'development, editorial hold or notes':/^(docs|tools|tests)\//.test(p)?'developer-only':'outside reviewed list'
 excluded.push({path:p,bytes,reason});continue
 }
 const target=root+'/candidate/'+p
 fs.mkdirSync(require('path').dirname(target),{recursive:true})
 const original=fs.readFileSync(p),output=compact(p,original)
 fs.writeFileSync(target,output,{flag:'wx'})
 files.push({path:p,bytes:output.length,sourceBytes:bytes,sourceHash:hash(original),category:p.split('.').pop(),sha256:hash(output)})
}
const sum=a=>a.reduce((n,x)=>n+x.bytes,0)
const stats={count:files.length,bytes:sum(files),excluded:excluded.length,excludedBytes:sum(excluded),sourceBytes:files.reduce((n,x)=>n+x.sourceBytes,0)+sum(excluded)}
fs.writeFileSync(root+'/manifest.json',JSON.stringify({stamp,head,parserVersion:version,source:'working tree including uncommitted changes',stats,files,excluded},null,2))
console.log(root,stats)
require('./validate.cjs')
