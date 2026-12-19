// Conservative deployment-only printer. Parser ranges protect comments and literals.
// Refuse outputs with a different syntax tree or an unknown parser installation.
const path=require('path'),fs=require('fs')
const base=process.env.DELLA_PRETTIER||path.join(process.env.USERPROFILE,'.vscode/extensions/esbenp.prettier-vscode-12.4.0/node_modules/prettier')
const version=JSON.parse(fs.readFileSync(path.join(base,'package.json'))).version
if(version!=='3.7.4')throw Error('Phase 4 requires reviewed Prettier 3.7.4 parsers')
const parsers={js:require(path.join(base,'plugins/acorn.js')).parsers.acorn,css:require(path.join(base,'plugins/postcss.js')).parsers.css}
function parse(text,js){
 return parsers[js?'js':'css'].parse(text,{parser:js?'acorn':'css'})
}
function signature(tree,js){
 const ignore=new Set(js?['start','end','range','loc','comments']:['source','raws','sourceIndex','spaces','trailingComma','inputs'])
 return (JSON.stringify(tree,function(k,v){
 if(!js&&this.type==='selector-combinator'&&k==='value'&&/^[ \r\n\t\f]+$/.test(v))return ' '
 if(ignore.has(k))return
 if(typeof v==='bigint')return String(v)
 if(k==='nodes'&&Array.isArray(v))return v.filter(n=>n.type!=='css-comment')
 return v
 }))
}
function compact(p,buf){
 if(!/^assets\/.*\.(css|js)$/.test(p))return buf
 const js=p.endsWith('.js'),s=buf.toString('utf8'),tree=parse(s,js)
 const spans=[]
 function comment(a,b){
 const text=s.slice(a,b)
 spans.push([a,b,/^(?:\/\*!|\/\/!)|@license|@preserve|copyright|©/i.test(text)?text:(/[\r\n]/.test(text)?'\n':' ')])
 }
 function visit(n){
 if(!n||typeof n!=='object')return
 if(n.type==='TemplateLiteral'||n.type==='Literal'){spans.push([n.start,n.end,s.slice(n.start,n.end)]);return}
 if(n.type==='css-decl'){
 const a=n.source.start.offset,b=n.source.end.offset
 spans.push([a,b,s.slice(a,b)]);return
 }
 if(n.type==='css-comment'){
 const a=n.source.start.offset,b=n.source.end.offset
 if(s.slice(a,a+2)!=='/*'||s.slice(b-2,b)!=='*/')throw Error('CSS comment offsets '+p)
 comment(a,b);return
 }
 if(!js){for(const c of n.nodes||[])visit(c);return}
 for(const [k,v] of Object.entries(n))if(k!=='comments'&&k!=='range'&&v&&typeof v==='object')visit(v)
 }
 visit(tree)
 if(js)for(const c of tree.comments)comment(c.start,c.end)
 spans.sort((a,b)=>a[0]-b[0]||b[1]-a[1])
 let result='',space='',next=0
 for(let i=0;i<s.length;){
 while(next<spans.length&&spans[next][0]<i)next++
 const span=spans[next]
 if(span?.[0]===i){
 const [,end,v]=span
 if(v===' '||v==='\n'){if(space!=='\n')space=v}
 else{if(!js&&'{;}'.includes(result.at(-1)))space='';result+=space+v;space=''}
 i=end;next++;continue
 }
 const ch=s[i++]
 if(ch==='\n'||ch==='\r'){space=js?'\n':' ';continue}
 if(ch===' '||ch==='\t'||ch==='\f'){space||=' ';continue}
 if(!js&&(ch==='"'||ch==="'")){
 result+=space+ch;space=''
 while(i<s.length){const c=s[i++];result+=c;if(c==='\\')result+=s[i++];else if(c===ch)break}
 continue
 }
 if(!js&&ch==='\\'){result+=space+ch+s[i++];space='';continue}
 if(!js&&('};{'.includes(ch)||'{;}'.includes(result.at(-1))))space=''
 result+=space+ch;space=''
 }
 result+='\n'
 const before=signature(tree,js),after=signature(parse(result,js),js)
 if(before!==after)throw Error('Syntax tree changed: '+p)
 const bytes=Buffer.from(result)
 return bytes.length<buf.length?bytes:buf
}
module.exports={compact,version}