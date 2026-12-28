// A transparent child-process relay for the engine and one-off Blender and Remotion jobs.
const {spawn,spawnSync}=require('node:child_process')
const path=require('node:path'), fs=require('node:fs')
const [project,engine,stage,total,exe,...args]=process.argv.slice(2)
if(!exe||!['Blender','Remotion'].includes(engine))throw Error('PROJECT Blender|Remotion STAGE TOTAL EXE ...ARGS')
const key=engine+'-'+Date.now()+'-'+process.pid, monitor=path.join(__dirname,'render-monitor.cjs')
const log=path.resolve(__dirname,'../.render-monitor',key+'.log')
const call=(...a)=>spawnSync(process.execPath,[monitor,...a],{encoding:'utf8',windowsHide:true})
fs.mkdirSync(path.dirname(log),{recursive:true})
if(fs.lstatSync(path.dirname(log)).isSymbolicLink())throw Error('Linked monitor directory')
const stream=fs.createWriteStream(log,{flags:'wx'})
if(call('track',key,project,engine,stage,log,total).status!==0)console.warn('Unable to register render in monitor')
const server=spawn(process.execPath,[monitor,'start'],{windowsHide:true,stdio:['ignore','inherit','inherit']})
server.on('error',()=>console.warn('Monitor unavailable'))
const child=spawn(exe,args,{windowsHide:true,stdio:['inherit','pipe','pipe']})
for(const pipe of ['stdout','stderr'])child[pipe].on('data',buf=>{process[pipe].write(buf);stream.write(buf)})
child.on('error',err=>console.error(err.message))
child.on('close',code=>{
 stream.end(code===0?'':'\nError: Render process exited with code '+code+'\n',()=>{
  if(code===0)call('finish',key)
  process.exitCode=code===0?0:1
 })
})
