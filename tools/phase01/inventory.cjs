// Bootstrap only. Never refresh public permissions during normal builds.
const {valid,walk}=require('./policy.cjs')
const paths=walk('.').filter(p=>valid(p)&&!/(\/(intro|firstpage-entry|della-loader|performance|TIERNAV2)\.(js|css)|Corporation\(1\)\.mp4)$/.test(p))
require('fs').writeFileSync(__dirname+'/public.txt',paths.join('\n')+'\n',{flag:'wx'})
console.log(paths.length)
