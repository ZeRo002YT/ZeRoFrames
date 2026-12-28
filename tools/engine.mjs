import {projectPath,media,inputOptions} from './paths.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import ffprobe from '@ffprobe-installer/ffprobe'
import {mix,cues} from './audio.mjs'
import {quality} from './quality.mjs'
if(fs.existsSync('.env'))process.loadEnvFile('.env')
const [cmd,id,opt]=process.argv.slice(2)
const ff=process.env.FFMPEG_PATH||ffmpeg.path,probe=process.env.FFPROBE_PATH||ffprobe.path
const win=process.platform==='win32'
const base=path.join(process.env.ProgramFiles||'C:/Program Files','Blender Foundation')
const installed=win&&fs.existsSync(base)?fs.readdirSync(base).sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(v=>path.join(base,v,'blender.exe')).find(f=>fs.existsSync(f)):'/Applications/Blender.app/Contents/MacOS/Blender'
const blender=process.env.BLENDER_PATH||(installed&&fs.existsSync(installed)?installed:'blender')
const venv=win?'.venv/Scripts/python.exe':'.venv/bin/python'
const python=process.env.PYTHON_PATH||(fs.existsSync(venv)?venv:win?'python':'python3')
const modes=['legacy','realistic','zero','editorial','off']
function requireThat(ok,msg){if(!ok)throw Error(msg)}
function run(bin,args,quiet=false){
 const engine=bin===blender&&args.includes('-P')?'Blender':args[0]?.includes('remotion-cli.js')&&args[1]==='render'?'Remotion':null
 if(engine&&!quiet){
  const plan=args.find(a=>typeof a==='string'&&a.endsWith('plan.json'))
  const total=plan?JSON.parse(fs.readFileSync(plan,'utf8')).frames:0
  args=['tools/monitored-render.cjs',id,engine,cmd+' · '+(engine==='Blender'?'Scene rendering':'Assembly'),String(total||0),bin,...args]
  bin=process.execPath
 }
 const p=spawnSync(bin,args,{encoding:'utf8',stdio:quiet?'pipe':'inherit',maxBuffer:64e6,windowsHide:true})
 if(p.status!==0)throw Error(p.error?.message||p.stderr||bin+' failed')
 return p.stdout
}
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2),{flag:'wx'})
const stamp=new Date().toISOString().replace(/\D/g,'')
const inspect=f=>JSON.parse(run(probe,['-v','error',...inputOptions,'-show_streams','-show_format','-of','json',f],true))
const bargs=['-b','--factory-startup','--disable-autoexec','--python-exit-code','1']
const safe=s=>requireThat(/^[\w][\w-]{0,63}$/.test(s||'')&&!/^(con|nul|prn|aux|com\d|lpt\d)$/i.test(s),'Choose a short project name')
const speech=(f,out)=>{run(python,['tools/speech.py',f,out,ff]);return read(out)}
const filename='stories/'+id+'.json'
function verify(s){
 requireThat(['A','B','Z'].includes(s.style)&&modes.includes(s.subtitles??'legacy'),'Invalid style or subtitles')
 if(s.words)projectPath(s.words,/^\.json$/i)
 requireThat(Array.isArray(s.shots)&&s.shots.length,'Add timed shots')
 let cursor=0
 for(const a of s.shots){
  // Only production choices can change with style. Preserve the user's timeline and script.
  const variant=a.variants?.[s.style]||{}
  for(const key of ['blend','camera','move','blur','speed','materials','zero','zeroPose','zeroSide','events','subjects','action','label'])if(key in variant)a[key]=variant[key]
  requireThat(a.blur===undefined||(Number.isFinite(a.blur)&&a.blur>=0&&a.blur<=1),'Blur must be 0–1')
  for(const key of ['Base Color','Normal','Height','Roughness'])for(const m of a.materials||[])if(key in m)projectPath(m[key],/^\.(png|jpe?g|webp|exr|hdr|tiff?|tga|bmp)$/i)
  requireThat(Number.isFinite(a.in)&&Number.isFinite(a.out)&&Math.round(a.in*30)===cursor&&Math.round(a.out*30)>cursor,'Timeline gap, overlap or empty shot at '+a.in)
  requireThat(a.action?.trim()&&a.camera&&a.blend,'Missing visual demonstration, camera or Blender source at '+a.in)
  projectPath(a.blend,/^\.blend$/i)
  requireThat(Number.isSafeInteger(Math.round(a.out*30))&&a.out<=86400&&Number.isFinite(a.first??1)&&Math.abs(a.first??1)<=1048574,'Invalid shot duration or first frame')
  requireThat(!a.rig,'Use an animated Blender scene for rigs')
  if(a.zero||a.zeroPose){
   requireThat(a.zero && /^zero_[a-z0-9_]+\.png$/.test(a.zeroPose||'') && projectPath('public/assets/zero/'+a.zeroPose,/^\.png$/),'Supply your own overlay PNG and purpose')
   requireThat(['left','right'].includes(a.zeroSide??'left'),'Invalid Zero placement')
  }
  requireThat(!a.zero||['hook','reaction','punchline'].includes(a.zero),'Give Zero a purpose')
  for(const f of [a.ambience,...(a.events||[]).map(e=>e.sound)].filter(Boolean))media(f)
  for(const e of a.events||[])requireThat(Number.isFinite(e.at)&&e.at>=0&&e.at<a.out-a.in,'Event outside shot')
  let last=-1
  for(const [time,rate] of a.speed||[[0,1]]){
   requireThat(Number.isFinite(time)&&time>last&&(last!==-1||time===0)&&time<a.out-a.in&&Number.isFinite(rate)&&rate>0&&rate<=1000,'Invalid speed ramp')
   last=time
  }
  a.start=cursor;cursor=Math.round(a.out*30);a.length=cursor-a.start
 }
 s.frames=cursor;s.seconds=cursor/30
 for(const f of [s.voice,...(s.music?[s.music]:[])])requireThat(f&&inspect(media(f)).streams.some(x=>x.codec_type==='audio'),'Missing audio '+f)
 requireThat(Number.isFinite(s.offset??0)&&(s.offset??0)>=0&&Number(inspect(s.voice).format.duration)+(s.offset??0)<=s.seconds+.05,'Narration exceeds timeline')
}
async function main(){
 for(const folder of ['out','public/assets','assets','library','stories'])fs.mkdirSync(projectPath(folder,null,true),{recursive:true})
 if(cmd==='demo'){
  const story=read(projectPath('stories/bounce-test.json',/^\.json$/))
  projectPath('out/demo.wav',/^\.wav$/,true)
  projectPath(story.shots[0].blend,/^\.blend$/,true)
  if(!fs.existsSync(projectPath('library/demo.blend',/^\.blend$/,true)))run(blender,[...bargs,'-P','tools/fixture.py'])
  if(!fs.existsSync('out/demo.wav'))run(ff,['-v','error','-n','-f','lavfi','-i','sine=frequency=440:duration=1.2','-af','afade=t=out:st=0.1:d=0.25','out/demo.wav'])
  run(process.execPath,['tools/engine.mjs','preview','bounce-test'])
  return
 }
 if(cmd==='doctor'){
  let bad=false
  for(const [exe,arg] of [[ff,'-version'],[probe,'-version'],[blender,'--version']]){
   try{console.log(run(exe,[arg],true).split('\n')[0])}catch(e){bad=true;console.error(exe,e.message)}
  }
  for(const f of ['node_modules/@fontsource/montserrat/latin-900.css'])if(!fs.existsSync(f)){console.error('Missing '+f);bad=true}
  run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'])
  if(bad)process.exitCode=1
  return
 }
 if(cmd==='assets'){
  const files=['assets','public/assets','library'].flatMap(dir=>fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(dir,path.join(e.parentPath,e.name))).filter(f=>/\.(blend|glb|fbx|obj|hdr|exr|wav|mp3|mp4|png|jpg|webp)$/i.test(f)).map(f=>path.join(dir,f).replaceAll('\\','/')))
  fs.writeFileSync(projectPath('library/catalog.json',/^\.json$/,true),JSON.stringify(files.map(file=>({file,bytes:fs.statSync(file).size})),null,2))
  console.log(files.length,'assets');return
 }
 if(cmd==='qa')return quality(media(id),inspect,ff)
 if(cmd==='speech'){
  const base='out/speech-'+stamp
  const words=speech(media(id),base+'.json');write(base+'-visemes.json',cues(words));console.log(base);return
 }
 if(!id && ['preview','final','render'].includes(cmd)){
  const list=[...fs.readdirSync('stories').filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5))]
  console.log('Choose a production: npm run '+cmd+' -- <name>\n'+list.join(', '));return
 }
 safe(id)
 if(cmd==='story'){
  requireThat(opt,'Supply a link, script file or quoted story')
  const rl=createInterface({input:process.stdin,output:process.stdout})
  let style
  try{style=(await rl.question('Which style? A cinematic | B illustrated comedy in 3D | Z realistic demonstration [A/B/Z] ')).trim().toUpperCase()}finally{rl.close()}
  requireThat(['A','B','Z'].includes(style),'Select A, B or Z')
  write(filename,{title:id,style,source:/^[^:\\]+\.(txt|md|srt)$/i.test(opt)?fs.readFileSync(projectPath(opt,/^\.(txt|md|srt)$/i),'utf8'):opt,subtitles:'legacy',voice:'',music:'',shots:[{in:0,out:3,say:'',action:'',blend:'',camera:'',first:1,speed:[[0,1]],blur:0.25,events:[]}]})
  console.log(filename);return
 }
 const mode=cmd==='render'?'final':cmd
 requireThat(['preview','final','check'].includes(mode),'Unknown command')
 const name=id+'-'+mode+'-'+stamp,dir='out/jobs/'+name
 const composition='BlenderStory'
  const s=read(projectPath(filename,/^\.json$/));if(opt)s.subtitles=opt
  s.subtitles??='legacy'
  verify(s)
  if(mode==='check'){console.log(s.frames,'frames');return}
  fs.mkdirSync(projectPath('out/jobs',null,true),{recursive:true})
  fs.mkdirSync(dir)
  const assets=dir+'/media'
  fs.mkdirSync(assets)
  const words=s.words?read(s.words):s.transcribe===false?[]:speech(s.voice,dir+'/words.json')
  requireThat((s.transcribe===false||words.length)&&words.every(w=>typeof w.word==='string'&&w.word&&Number.isFinite(w.start)&&Number.isFinite(w.end)&&w.start>=0&&w.end>=w.start),'Invalid word timings')
  s.visemes=cues(words,s.offset)
  const beats=s.captions?.map(c=>({startFrame:Math.round(c.in*30),endFrame:Math.round(c.out*30),text:c.text,zone:c.zone,highlight:c.highlight}))??s.shots.filter(a=>a.say).map(a=>({startFrame:a.start,endFrame:a.start+a.length,text:a.say,zone:a.zone,highlight:a.highlight}))
  const timed=words.map(w=>({text:w.word,startFrame:Math.round(30*(w.start+(s.offset||0))),endFrame:Math.round(30*(w.end+(s.offset||0)))}))
  s.beats=s.autoCaptions||!beats.length?timed:beats
  for(const beat of s.beats)if(beat.text.length>52)console.warn('Consider shorter captions at frame',beat.startFrame)
  s.mix='mix.wav'
  mix(run,ff,s,assets+'/'+s.mix)
  for(const a of s.shots)if(a.zeroPose)fs.copyFileSync('public/assets/zero/'+a.zeroPose,assets+'/'+a.zeroPose)
  s.shots.forEach((a,i)=>a.src=i+'.mp4')
  write(dir+'/plan.json',s)
  run(blender,[...bargs,'-P','tools/produce.py','--',path.resolve(dir+'/plan.json'),mode,ff])
  for(const a of s.shots)requireThat(+inspect(assets+'/'+a.src).streams[0].nb_frames===a.length,'Incorrect shot duration')
  const props={title:s.title,frames:s.frames,style:s.style,beats:s.beats,subtitles:s.subtitles,mix:s.mix,
    shots:s.shots.map(({src,start,length,zeroPose,zeroSide,label,diagram})=>({src,start,length,zeroPose,zeroSide,label,diagram}))}
 const file='out/'+name
 write(file+'.json',props)
 run(process.execPath,['node_modules/@remotion/cli/remotion-cli.js','render','src/index.ts',composition,file+'.mp4','--props='+file+'.json','--scale='+(mode==='preview'?'.5':'1'),'--concurrency=2','--overwrite=false','--public-dir='+assets])
 quality(file+'.mp4',inspect,ff,props.frames,mode)
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
