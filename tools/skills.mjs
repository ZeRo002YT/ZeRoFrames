import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'

const root = '.agents/skills'
const {skills} = JSON.parse(fs.readFileSync('skills-lock.json','utf8'))
const sources = new Map()
const allowed=new Set(['anthropics/skills','bradautomates/claude-video','CloudAI-X/threejs-skills','JuneYaooo/rea-video'])
function rejectLink(file){
  if(fs.lstatSync(file,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Refusing linked skill path')
}
rejectLink('.agents');rejectLink(root)
function verify(name, folder) {
  rejectLink(folder)
  for(const entry of fs.readdirSync(folder,{recursive:true,withFileTypes:true}))
    if(entry.isSymbolicLink()) throw Error('Refusing linked file in '+name)
  const body = fs.readFileSync(path.join(folder,'SKILL.md'),'utf8')
  if (!body.startsWith('---') || !/^description:\s*\S/m.test(body) ||
      body.match(/^name:\s*['"]?([\w-]+)/m)?.[1] !== name)
    throw Error('Invalid skill metadata in '+folder)
}
for (const name of ['shot-director','blender-reference-match']) verify(name,path.join(root,name))
for (const [name,{source,commit,skillPath}] of Object.entries(skills)) {
  if (!allowed.has(source) || !/^[\w-]+$/.test(name) || !/^[\w-]+\/[\w-]+$/.test(source) ||
      !/^[0-9a-f]{40}$/.test(commit) || skillPath!=='skills/'+name+'/SKILL.md')
    throw Error('Unexpected lock entry '+name)
  const target = path.join(root,name)
  if (fs.existsSync(target)) { verify(name,target); continue }
  const key = source+'@'+commit
  if (!sources.has(key)) sources.set(key,[])
  sources.get(key).push(name)
}
for (const [key,names] of sources) {
  const [source,commit] = key.split('@')
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'zeroframes-'))
  const git = (...args)=>execFileSync('git',args,{cwd,stdio:'inherit',env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})
  try {
    console.log('Installing',key)
    git('init','-q')
    git('fetch','--quiet','--depth=1','https://github.com/'+source+'.git',commit)
    const tree=execFileSync('git',['ls-tree','-r',commit,'--',...names.map(n=>'skills/'+n)],{cwd,encoding:'utf8'})
    if(tree.trim().split('\n').some(line=>!/^100(644|755) blob /.test(line)))throw Error('Unexpected skill file mode')
    git('checkout','--quiet',commit,'--',...names.map(n=>'skills/'+n))
    for (const name of names) {
      const folder = path.join(cwd,'skills',name)
      verify(name,folder)
      fs.cpSync(folder,path.join(root,name),{recursive:true,errorOnExist:true,force:false})
    }
  } finally { fs.rmSync(cwd,{recursive:true,force:true}) }
}
console.log('Verified metadata for',Object.keys(skills).length+2,'project skills.')
