import {mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {readdirSync,lstatSync} from 'node:fs'
import {projectPath} from './paths.mjs'
import {dirname} from 'node:path'

// Publish only the site and explicitly selected media. Never copy the workspace.
const dest='pages-preview'
const copied=new Set()
function put(from,to=from){
  projectPath(from)
  projectPath(dest+'/'+to,null,true)
  copied.add(to)
  mkdirSync(dirname(dest+'/'+to),{recursive:true})
  copyFileSync(from,dest+'/'+to)
}
for(const f of ['index.html','style.css','main.js','mark.svg','hero.jpeg'])put('site/'+f,f)
for(const f of ['deadpan-turnaround.png','deadpan-model.png','monitor.png','demo.gif','shrimp.gif','text-safe-area.png','banner.png'])put('assets/'+f)
put('examples/new-year-flight.txt')
put('node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2','montserrat.woff2')
put('node_modules/@fontsource/montserrat/LICENSE','Montserrat-LICENSE.txt')
for(const name of readdirSync(dest,{recursive:true})){
  const st=lstatSync(dest+'/'+name)
  if(st.isSymbolicLink()||(!st.isDirectory()&&!copied.has(name.replaceAll('\\','/'))))throw Error('Unexpected Pages artifact: '+name)
}
// Local drafts can play the original film without distributing it.
if(!process.env.CI && existsSync('out/showcase.mp4') && existsSync('GITHUB.html')){
  writeFileSync(dest+'/index.html',readFileSync('site/index.html','utf8').replace('<body id="top">','<body id="top" data-local-review>'))
}
console.log('Built '+dest+'/index.html')
