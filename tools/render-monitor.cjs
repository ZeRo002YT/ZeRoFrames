// Local Blender and Remotion job monitor. No remote control endpoints.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const base = fs.realpathSync(path.join(__dirname,'..'));
const folder = path.join(base,'.render-monitor');
const host = '127.0.0.1'
let port = 4317
const workspace = require('node:crypto').createHash('sha256').update('v2:'+base).digest('hex').slice(0,16)
const valid = id => typeof id==='string' && /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,79}$/.test(id);
const iso = ms => new Date(ms).toISOString();
function inWorkspace(p) {
  const relative=path.relative(base,p);
  if (!relative || relative==='..' || relative.startsWith('..'+path.sep) || path.isAbsolute(relative) || relative.includes(':'))
    throw Error('Expected a path inside the workspace');
  return p;
}
function local(p) {
  if(fs.lstatSync(folder,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Linked monitor directory');
  const abs=inWorkspace(path.resolve(base,p));
  return inWorkspace(fs.realpathSync(abs));
}
function record(id) {
  if(!valid(id)) throw Error('Invalid job ID');
  return path.join(folder,id+'.json');
}
function save(job) {
  fs.mkdirSync(folder,{recursive:true});
  local(folder);
  const dest=record(job.id), tmp=dest+'.'+process.pid+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(job,null,2),{flag:'wx'});
  fs.renameSync(tmp,dest);
}
function load(id) {
  const job=JSON.parse(fs.readFileSync(local(record(id)),'utf8'));
  if(job.id!==id) throw Error('Invalid job file');
  return job;
}
function ids() {
  if(!fs.existsSync(folder)) return [];
  return fs.readdirSync(local(folder)).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(valid);
}
function tail(file,size){
  const fd=fs.openSync(file,'r');
  try {
    const length=Math.min(1024*1024,size);
    const buf=Buffer.alloc(length);
    const end=fs.readSync(fd,buf,0,length,size-length);
    return buf.toString(buf[1]===0||buf[3]===0||buf[0]===255?'utf16le':'utf8',0,end)
      .replace(/\x1b\[[0-9;?]*[a-zA-Z]/g,'');
  } finally {fs.closeSync(fd)}
}
function duration(s) {
  if(s.includes(':'))return s.split(':').reduce((a,b)=>60*a+Number(b),0);
  let t=0;
  for(const m of s.matchAll(/([\d.]+)\s*([hms])/gi))t+=Number(m[1])*({h:3600,m:60,s:1})[m[2].toLowerCase()];
  return t;
}
function parse(data,total){
  let frame=0,elapsed=0,first,eta=null,image=null,error=false,done=false,encoding=false,count=0,detail='';
  for(const line of data.split(/[\r\n]+/)){
    const prep=line.match(/\b(Bundling|Copying public dir|Getting composition|Preparing render|Rendering frames|Encoding video|Muxing)\b(?:\s+(\d+%))?/i);
    if(prep)detail=prep[0];
    if(/Traceback \(most recent call last\)|\b(?:fatal error|error|exception):|out of memory|render cancelle?d|build failed|uncaught exception|exited with code [1-9]/i.test(line))error=true;
    let m=line.match(/\bSaved:\s*['"]?([^'"]+?\.(?:png|jpe?g))['"]?\s*$/i);
    if(m){
      image=m[1].trim();count++;detail='';
      const trailing=image.match(/(\d+)\.[^.]+$/);
      frame=trailing?Number(trailing[1]):count;
      const stamp=line.match(/(?:^|\s)(\d+(?::\d+){1,2}(?:\.\d+)?)/);
      if(stamp){elapsed=duration(stamp[1]);first??={frame,elapsed}}
      done=total>0&&frame>=total;
      error=false;
    }
    m=line.match(/\b(rendered|encoded)\s+([\d,]+)\s*\/\s*([\d,]+)/i);
    if(m){
      detail='';
      frame=Number(m[2].replace(/,/g,''));total=Number(m[3].replace(/,/g,''))||total;
      encoding=m[1].toLowerCase()==='encoded';
      done=encoding&&frame>=total;
      const remain=line.match(/time remaining:\s*((?:[\d.]+\s*[hms]\s*)+|[\d:]+)/i);
      eta=remain?duration(remain[1]):null;
      error=false;
    }
    if(/^\s*\+\s+.*\.(?:mp4|mov|webm|mkv|gif)\b/i.test(line))done=true;
  }
  if(!eta && first && frame>first.frame && elapsed>first.elapsed)
    eta=(elapsed-first.elapsed)*(total-frame)/(frame-first.frame);
  return {frame,total,eta,image,error,done,encoding,detail};
}
function photo(job,name){
  if(!name||!/\.(png|jpe?g)$/i.test(name))return null;
  for(const p of [name,path.resolve(base,path.dirname(job.log),name)]){
    try {
      const file=local(p);
      if(!path.relative(base,file).split(path.sep).join('/').startsWith('out/jobs/'))continue;
      if(!/\.(png|jpe?g)$/i.test(file)||!fs.statSync(file).isFile())continue;
      const b=Buffer.alloc(8),fd=fs.openSync(file,'r');
      try{fs.readSync(fd,b,0,8,0)}finally{fs.closeSync(fd)}
      if(b.toString('hex')==='89504e470d0a1a0a')return {file,type:'image/png'};
      if(b[0]===255&&b[1]===216&&b[2]===255)return {file,type:'image/jpeg'};
    }catch{}
  }
  return null;
}
const cache=new Map();
function status(id){
  const {project,engine,stage,log,total:goal,started,finished}=load(id);
  let updated=started,stamp=null,p={frame:0,total:goal};
  try {
    const file=local(log),st=fs.statSync(file);
    if(!st.isFile()||!file.endsWith('.log'))throw Error('Invalid log');
    updated=iso(st.mtimeMs);stamp=[file,st.mtimeMs,st.size,goal].join('|');
    if(cache.get(id)?.stamp===stamp)p=cache.get(id).p;
    else {
      p=parse(st.size?tail(file,st.size):'',goal);
      cache.set(id,{stamp,p});
    }
  }catch{}
  let {frame,total,eta}=p;
  const state=finished?'completed':p.error?'error':p.done?'completed':!stamp?'queued':
    Date.now()-Date.parse(updated)>300000?'stalled':'running';
  if(state==='completed'){frame=total;eta=0;if(finished)updated=finished}
  else if(state!=='running'||!frame)eta=null;
  else if(eta==null&&frame<total&&Date.parse(updated)>Date.parse(started))
    eta=(Date.parse(updated)-Date.parse(started))*.001*(total-frame)/frame;
  const image=photo({log},p.image);
  const preview=image?'/preview/'+id:null;
  const percent=state==='completed'?100:total?Math.min(100,Math.round(1000*frame/total)/10):0;
  return {image,job:{id,project,engine,stage:p.encoding&&state==='running'?'Encoding':stage,state,frame,total,percent,
    started,updated,eta:eta==null?null:Math.max(0,Math.round(eta)),log,preview,
    detail:state==='error'?'Render failed. See the job log above.':state==='stalled'?'No new log entry in five minutes.':state==='running'?p.detail||'':''}};
}

function serve(){
  const html=fs.readFileSync(local('tools/render-monitor.html'),'utf8').replaceAll('\r\n','\n');
  const script=html.split('<script>')[1].split('</script>')[0];
  const hash=require('node:crypto').createHash('sha256').update(script).digest('base64');
  const server=http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'self'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'sha256-"+hash+"'");
    const fail=n=>{res.statusCode=n;res.end()};
    if(![host+':'+port,'localhost:'+port].includes(req.headers.host))return fail(403);
    if(req.method!=='GET'&&req.method!=='HEAD')return fail(405);
    const route=req.url.split('?')[0];
    try{
      const site=req.headers['sec-fetch-site'];
      const direct=route==='/'&&req.headers['sec-fetch-mode']==='navigate'&&req.headers['sec-fetch-dest']==='document';
      if(!direct&&((site&&!['same-origin','none'].includes(site))||(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)))return fail(403);
      if(route==='/api/status'){
        const jobs=[];
        for(const id of ids())try{jobs.push(status(id).job)}catch{}
        jobs.sort((a,b)=>b.started.localeCompare(a.started));
        res.setHeader('Content-Type','application/json; charset=utf-8');
        return res.end(JSON.stringify({workspace,jobs,time:iso(Date.now())}));
      }
      const resource=route==='/'?{file:local('tools/render-monitor.html'),type:'text/html; charset=utf-8'}:
        route.startsWith('/preview/')?status(route.slice(9)).image:null;
      if(!resource)return fail(404);
      res.setHeader('Content-Type',resource.type);
      if(route==='/')return res.end(html);
      const stream=fs.createReadStream(resource.file);
      stream.on('error',()=>res.destroy());stream.pipe(res);
    }catch{fail(404)}
  });
  server.on('error',e=>{console.error(e.message);process.exitCode=1});
  server.listen(port,host,()=>{port=server.address().port;console.log('http://'+host+':'+port+'/')});
}
async function online(){
  try{
    const r=await fetch('http://'+host+':'+port+'/api/status',{redirect:'manual',signal:AbortSignal.timeout(1100)});
    return r.ok && (await r.json().catch(()=>({}))).workspace===workspace ? 'ours' : 'busy';
  }catch{return false}
}
async function main([cmd,id,project,engine,stage,file,total]) {
  if(cmd==='serve'){port=Number(id||4317);return serve()}
  if(cmd==='start'){
    while(await online()==='busy' && port<4330)port++
    if(await online()==='busy')throw Error('No available monitor port')
    if(!(await online())){
      const child=spawn(process.execPath,[__filename,'serve',String(port)],{cwd:base,windowsHide:true,detached:true,stdio:'ignore'});
      child.unref();
      for(let i=0;i<25;i++){
        await new Promise(resolve=>setTimeout(resolve,150));
        if(await online()==='ours')break;
      }
      if(await online()!=='ours')throw Error('Dashboard did not start on port '+port);
    }
    fs.mkdirSync(folder,{recursive:true}); local(folder);
    const tmp=path.join(folder,'port-'+process.pid);
    fs.writeFileSync(tmp,String(port),{flag:'wx'});
    fs.renameSync(tmp,path.join(folder,'port'));
    return console.log('http://'+host+':'+port+'/');
  }
  if(cmd==='finish')save({...load(id),finished:iso(Date.now())});
  else if(cmd==='track'&&valid(id)&&project&&engine&&stage&&file&&Number.isSafeInteger(+total)&&+total>=0){
    const abs=inWorkspace(path.resolve(base,file));
    if(fs.existsSync(abs))local(abs);
    save({id,project,engine,stage,log:path.relative(base,abs).split(path.sep).join('/'),total:Number(total),started:iso(Date.now())});
  }
  else throw Error('Usage: node tools/render-monitor.cjs serve | start | track ID PROJECT ENGINE STAGE LOG TOTAL | finish ID');
  console.log(JSON.stringify(status(id).job));
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={parse,photo,tail};
