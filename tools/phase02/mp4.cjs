// Narrow ISO BMFF reader for the project's single-description AVC tracks.
const {strict:assert}=require('assert')
const u=(b,i)=>b.readUInt32BE(i)
function list(b,offset=0){
 const a=[]
 for(let i=offset;i<b.length;){
 const n=u(b,i);assert(n>=8&&i+n<=b.length)
 a.push([b.toString('ascii',i+4,i+8),b.subarray(i+8,i+n)])
 i+=n
 }
 return a
}
const get=(b,k,o)=>list(b,o).find(x=>x[0]===k)?.[1]
function ints(...ns){const b=Buffer.alloc(4*ns.length);ns.forEach((n,i)=>b.writeUInt32BE(n,4*i));return b}
function box(k,...data){const b=Buffer.concat(data);return Buffer.concat([ints(8+b.length),Buffer.from(k),b])}
function read(b){
 const moov=get(b,'moov'),tracks=list(moov).filter(([k])=>k==='trak').map(x=>x[1])
 const handler=t=>get(get(t,'mdia'),'hdlr').toString('ascii',8,12)
 const track=tracks.find(t=>handler(t)==='vide')
 const mdia=get(track,'mdia'),minf=get(mdia,'minf'),s=get(minf,'stbl')
 const avc=get(get(s,'stsd'),'avc1',8),description=get(avc,'avcC',78)
 const codec='avc1.'+description.toString('hex',1,4)
 const sz=get(s,'stsz'),co=get(s,'stco'),sc=get(s,'stsc'),ct=get(s,'ctts'),st=get(s,'stts'),ss=get(s,'stss')
 assert(u(sz,4)===0&&u(st,4)===1&&ct[0]===0&&description[0]===1)
 const scale=u(get(mdia,'mdhd'),12),delta=u(st,12),fps=scale/delta
 const count=u(sz,8),sync=Array.from({length:u(ss,4)},(_,i)=>u(ss,8+i*4))
 const samples=[],cts=[]
 for(let i=0;i<u(ct,4);i++)cts.push(...Array(u(ct,8+8*i)).fill(u(ct,12+8*i)))
 for(let c=0,j=0;c<u(co,4);c++){
 if(j+1<u(sc,4)&&u(sc,8+12*(j+1))<=c+1)j++
 let offset=u(co,8+c*4)
 for(let n=0;n<u(sc,12+12*j);n++){
 const i=samples.length,length=u(sz,12+4*i)
 assert(offset+length<=b.length)
 samples.push([offset,length,Math.round((i*delta+cts[i]-Math.min(...cts.map((x,j)=>x+j*delta)))*1e6/scale),sync.includes(i+1)])
 offset+=length
 }
 }
 assert(samples.length===count&&cts.length===count)
 const info={codec,count,fps,duration:count/fps,width:avc.readUInt16BE(24),height:avc.readUInt16BE(26),audio:tracks.some(t=>handler(t)==='soun'),fast:b.indexOf('moov')<b.indexOf('mdat'),kbps:Math.round(b.length*8*fps/count/1000)}
 return {info,samples,description,moov,track,mdia,minf,s,avc,st,ftyp:get(b,'ftyp')}
}
function mux(m,frames,config){
 const {ftyp,moov,track,mdia,minf,s,avc,st}=m
 const copy=(b,k)=>box(k,get(b,k))
 const rebuild=(b,k,value)=>box(k,...list(b).map(([key,v])=>box(key,value[key]||v)))
 const same=!config
 const delta=u(st,12)
 const delay=same?0:Math.max(0,...frames.map((f,i)=>i-f.presentation))
 const composition=same?copy(s,'ctts'):box('ctts',ints(0,frames.length,...frames.flatMap((f,i)=>[1,(f.presentation-i+delay)*delta])))
 assert(frames.length===m.info.count)
 const keys=frames.flatMap((f,i)=>f.key?[i+1]:[])
 assert(keys[0]===1)
 const metadata=offset=>{
 const stbl=box('stbl',box('stsd',ints(0,1),box('avc1',avc.subarray(0,78),box('avcC',config||m.description))),
 box('stts',st),box('stss',ints(0,keys.length,...keys)),composition,
 box('stsc',ints(0,1,1,frames.length,1)),box('stsz',ints(0,0,frames.length,...frames.map(f=>f.data.length))),
 box('stco',ints(0,1,offset)))
 const edit=Buffer.from(get(get(track,'edts'),'elst'))
 assert(edit[0]===0&&u(edit,4)===1)
 if(!same)edit.writeUInt32BE(delay*delta,12)
 const media=rebuild(mdia,'mdia',{minf:rebuild(minf,'minf',{stbl:stbl.subarray(8)}).subarray(8)})
 return box('moov',copy(moov,'mvhd'),box('trak',copy(track,'tkhd'),box('edts',box('elst',edit)),media))
 }
 const f=box('ftyp',ftyp)
 return Buffer.concat([f,metadata(f.length+metadata(0).length+8),box('mdat',...frames.map(f=>f.data))])
}
module.exports={read,mux}
