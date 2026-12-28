import {spawnSync} from 'node:child_process'
import {existsSync, lstatSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const win = process.platform === 'win32'
const venv = win ? '.venv/Scripts/python.exe' : '.venv/bin/python'
const probe = 'import sys,venv,ensurepip; print("%d.%d" % sys.version_info[:2])'

export function selectPython(check, platform, existing, explicit) {
  const choices = existing ? [[venv]] : [
    ...(explicit ? [[explicit]] : []),
    ...(platform === 'win32' ? [['py','-3.12'],['py','-3.11']] : []),
    ['python3.12'], ['python3.11'], ['python3'], ['python']
  ]
  for (const command of choices) {
    if (['3.12','3.11'].includes(check(command))) return command
  }
  if (existing) throw Error('The existing .venv is incompatible. Preserve it and use a fresh folder or a Python 3.11/3.12 project environment.')
  throw Error('Install Python 3.12 or 3.11 with venv and pip, then retry setup. On Linux check the matching python3-venv package.')
}

function run(label, exe, args) {
  console.log('\n> '+label)
  const result = spawnSync(exe,args,{stdio:'inherit',windowsHide:true})
  if (result.error || result.status !== 0)
    throw Error(label+' failed. '+(result.error?.message || 'Check the output above, fix the cause and retry.'))
}

function setup(args) {
  process.chdir(fileURLToPath(new URL('../',import.meta.url)))
  if (args.length > 1 || (args.length && !['--core','--python-only'].includes(args[0])))
    throw Error('Use npm run setup, npm run setup:core or npm run setup:python.')
  const core = args.includes('--core')
  const pythonOnly = args.includes('--python-only')
  if (Number(process.versions.node.split('.')[0]) < 22) throw Error('Install Node.js 24 LTS.')
  run('Checking Git','git',['--version'])
  let python
  if (!core) {
    process.env.PYTHONUTF8='1'
    if (lstatSync('.venv',{throwIfNoEntry:false})?.isSymbolicLink())
      throw Error('Use a project-local .venv directory instead of a link.')
    python = selectPython(([bin,...flags])=>{
      const p = spawnSync(bin,[...flags,'-c',probe],{encoding:'utf8',timeout:15000,windowsHide:true})
      return p.status === 0 ? p.stdout.trim() : ''
    },process.platform,existsSync('.venv'),process.env.PYTHON_PATH)
    console.log('Python selected:',python.join(' '))
  }
  if (!pythonOnly) {
    if (!process.env.npm_execpath) throw Error('Start with npm run setup.')
    run('Installing locked dependencies',process.execPath,[process.env.npm_execpath,'ci','--ignore-scripts'])
    run('Preparing media tools',process.execPath,['tools/prepare-media.mjs'])
    run('Installing project skills',process.execPath,['tools/skills.mjs'])
  }
  if (python) {
    run('Installing and testing local Python tools and Chromium',python[0],[...python.slice(1),'tools/setup-skills.py'])
  }
  if (!pythonOnly) run('Checking Blender, media tools and TypeScript',process.execPath,['tools/engine.mjs','doctor'])
  console.log('\n'+(core?'Core setup passed.':pythonOnly?'Python checks passed.':'Local setup passed.'))
  console.log('Next: npm test and npm run demo. See docs/connections.md for optional connections.')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { setup(process.argv.slice(2)) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
