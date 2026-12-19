const fs=require('fs'),path=require('path'),crypto=require('crypto')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const blocked=/(^|\/)(\.|node_modules\/|tools\/|tests?\/|docs\/|temp\/|private\/|internal\/|backup\/)|(?:^|[-_. /])(secret|private|unpublished|internal|backup|debug|test|draft)(?:[-_. /]|$)|(?:\.env|\.bak|\.zip|\.map|\.log|\.tmp|\.sql|\.pem|\.key|\.old)(\.|$)/i
function valid(p){
 if(/(^|\/)(poseidon|gunflash)(?:[./(]|$)/i.test(p))return false
 return !blocked.test(p)&&!/[\\:\x00-\x1f]/.test(p)&&path.posix.normalize(p)===p&&
 /^(index\.html|sw\.js|pages\/(?!alt\.|GlobalTest\.|GunFlash\.|Poseidon\.)[^/]+\.html|assets\/(css\/[^/]+\.css|js\/[^/]+\.js|languages\/(en|de|es|fil)(\.content)?\.json|(images|video)\/.+\.(webp|jpg|png|mp4)))$/.test(p)
}
function walk(root,prefix=''){
 const paths=[]
 for(const name of fs.readdirSync(path.join(root,prefix))){
 const p=prefix+name
 if(root==='.'&&['.git','dist','.phase-01','docs/phase-01/evidence','docs/phase-01b/evidence','docs/phase-02/evidence','docs/phase-02b/evidence','docs/phase-03/evidence','docs/phase-04/evidence'].includes(p))continue
 const st=fs.lstatSync(path.join(root,p))
 if(st.isSymbolicLink())throw Error('Link forbidden: '+p)
 if(st.isDirectory()){
 if(root!=='.'&&blocked.test(p+'/'))throw Error('Prohibited directory '+p)
 paths.push(...walk(root,p+'/'))
 }
 else if(st.isFile())paths.push(p)
 else throw Error('Unexpected object '+p)
 }
 return paths.sort()
}
module.exports={valid,walk,hash}
