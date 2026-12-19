// Start Electron outside the project so early crash logs stay in TEMP.
const task=process.argv[2]
if(!['build','validate','compare','browser','summary'].includes(task))throw Error('Unknown task')
process.chdir(require('path').resolve(__dirname,'../..'))
require('./'+task+'.cjs')
