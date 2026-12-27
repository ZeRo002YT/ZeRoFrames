// Local approximation of a GitHub visitor's view. No GitHub API calls or uploads.
import {readFileSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {marked} from 'marked'
import GithubSlugger from 'github-slugger'
const read=f=>readFileSync(f,'utf8')
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const profile=process.argv[2]
const folder=profile?'../ZeRo002YT-profile/':''
const after=profile==='after'
const name=profile?'ZeRo002YT':'ZeRoFrames'
const home=profile?'PROFILE.html':'GITHUB.html'
const slugger=new GithubSlugger()
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=(path)=>'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3">'+path+'</svg>'
const book=icon('<path d="M8 4Q5 2 1 3v10q4-1 7 1 3-2 7-1V3Q11 2 8 4v10"/>')
const dir=icon('<path fill="currentColor" d="M1 3h5l2 2h7v8H1z"/>')
const file=icon('<path d="M3 1h6l4 4v10H3z M9 1v4h4"/>')
const user='ZeRo002YT'
const css=read('node_modules/github-markdown-css/github-markdown-dark.css')
const md=read(folder+(after?'README-after-launch.md':'README.md'))
const article=marked.parse(md,{gfm:true}).replace(/<h([1-6])>(.*?)<\/h\1>/g,(_,n,label)=>
 '<h'+n+' id="'+slugger.slug(label.replace(/<[^>]*>/g,''))+'">'+label+'</h'+n+'>')
 .replace(/<img src="https:[^"]+" alt="([^"]+)">/g,(_,alt)=>{
 if(alt==='Visit official website')return '<span class="website">VISIT OFFICIAL WEBSITE</span>'
 const values={Tests:'workflow',Release:'pending',MIT:'MIT',Blender:'5',TypeScript:'React'}
 return '<span class="badge">'+(alt==='MIT'?'license':alt)+'<b>'+esc(values[alt]||'')+'</b></span>'
 })
 .replaceAll('https://zero002yt.github.io/ZeRoFrames/',profile?'../ZeRoFrames/pages-preview/index.html':'pages-preview/index.html')
 .replaceAll('https://github.com/ZeRo002YT/ZeRoFrames#',profile?'../ZeRoFrames/GITHUB.html#':'#')
 .replace('href="https://github.com/ZeRo002YT/ZeRoFrames"','href="../ZeRoFrames/GITHUB.html"')
const readme='<section id="readme">'+(profile?'<div class="crumb">ZeRo002YT / <b>README</b>.md</div>':'<div class="tabs"><b>'+book+' README</b><a href="LICENSE">MIT license</a></div>')+'<article class="markdown-body">'+article+'</article></section>'
function repo(){
 const entries=git('ls-files').split('\n').filter(Boolean)
 const rows=[...new Set(entries.map(f=>f.split('/')[0]))].map(n=>[n,entries.some(f=>f.startsWith(n+'/'))])
 rows.sort(([a,x],[b,y])=>Number(y)-Number(x)||a.localeCompare(b))
 const list=rows.map(([n,d])=>{
  const msg=git('log','-1','--format=%s','--',n)
  return '<div class="entry">'+(d?dir:file)+'<a href="'+esc(n)+(d?'/':'')+'">'+esc(n)+'</a><span>'+esc(msg)+'</span></div>'
 }).join('')
 return `<div class="headline"><strong>▣ &nbsp;ZeRoFrames</strong><small>Preview</small><a class="right" href="#readme">Jump to README ↓</a></div>
 <main><div class="content"><div class="tools"><b>⑂ &nbsp; main ⌄</b><a class="right" href="pages-preview/index.html">View site ↗</a><a class="green" href="../ZeRoFrames-review.zip">Code ↓</a></div>
 <section class="listing"><div class="entry latest"><strong>ZeRo002YT</strong><span>${esc(git('log','-1','--format=%s'))}</span><b>${git('rev-list','--count','HEAD')} commits</b></div>${list}</section>
 ${readme}</div><aside><h3>About</h3><p>A Blender and Remotion engine for vertical 3D video, with timed JSON shots, audio mixing, render monitoring and Codex skills.</p><a href="pages-preview/index.html">↗ zero002yt.github.io/ZeRoFrames/</a>
 <p>${['blender','remotion','video-editing','3d-animation','codex-skills','ffmpeg','typescript','python','video-production','rendering','react'].map(t=>'<i>'+t+'</i>').join(' ')}</p>
 <a href="#readme">▤ &nbsp; Readme</a><br><a href="LICENSE">⚖ &nbsp; MIT license</a><hr><h3>Releases</h3><p class="muted">No release published</p></aside></main>`
}
function person(){
 return `<main class="person"><aside><img class="avatar" src="avatar.svg" alt="Proposed ZeRo avatar"><h1>ZeRo</h1><span class="muted">ZeRo002YT</span><p>${esc(read(folder+'bio.txt'))}</p><a href="https://youtube.com/@notzeroframes">↗ youtube.com/@notzeroframes</a><hr><a href="${after?'PROFILE.html':'AFTER-LAUNCH.html'}">${after?'View pre-launch draft':'View launch draft'} →</a></aside>
 <div class="content">${readme}${after?'<h3>Proposed pin</h3><section class="pin"><a href="../ZeRoFrames/GITHUB.html">▣ ZeRoFrames</a><p>Direct 3D shorts in Codex, render scenes in Blender and assemble them with Remotion.</p></section>':''}</div></main>`
}
const markup=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · Local GitHub preview</title>
<style>${css}
*{box-sizing:border-box}body{margin:0;background:#0d1117;color:#f0f6fc;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:#58a6ff;text-decoration:none}a:hover{text-decoration:underline}
.notice{text-align:center;padding:7px;background:#342811;color:#ffdc8c;font-size:13px}
header{background:#010409;border-bottom:1px solid #3d444d;padding:14px 3% 0}.crumb,nav,.headline,.tools,.entry,.tabs,.tabs b{display:flex;align-items:center;gap:12px}.crumb{font-size:14px}.crumb img{border-radius:50%;width:28px}.right{margin-left:auto}nav,.tabs{gap:24px;padding-top:10px;overflow:auto;white-space:nowrap}nav>*,.tabs>*{padding:10px 0;color:inherit}nav b,.tabs b{border-bottom:2px solid #f78166}
main,.headline{width:min(1216px,94%);margin:auto}.headline{padding:20px 0;border-bottom:1px solid #3d444d}.headline strong{font-size:20px}small{border:1px solid #3d444d;border-radius:20px;color:#9198a1;padding:1px 7px;font-weight:bold}
main{display:grid;grid-template-columns:minmax(0,1fr) 288px;gap:28px;padding-block:24px 90px}.person{grid-template-columns:296px minmax(0,1fr)}.avatar{width:95%;border-radius:50%}.person h1{margin:12px 0 0;font-size:27px;line-height:1.25}.person aside span{font-size:20px}.content{min-width:0}section{border:1px solid #3d444d;border-radius:7px;overflow:hidden}.listing{margin:16px 0}.entry{padding:9px 16px;border-bottom:1px solid #212830;min-width:0}.entry:last-child{border:none}.entry a,.latest strong{color:inherit;width:27%;flex:none}.entry svg,.entry span,.muted{color:#9198a1}.entry span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.latest{background:#151b23;padding-block:15px}.entry:hover{background:#161b22}
.tools b,.green{padding:6px 14px;border:1px solid #3d444d;border-radius:6px;color:white;background:#212830}.green{background:#238636;font-weight:600}.tabs{padding:4px 18px 0;border-bottom:1px solid #3d444d}.person section .crumb{display:block;color:#9198a1;padding:18px 24px 0;font:12px monospace}
.markdown-body{padding:32px;overflow-wrap:anywhere}.person .markdown-body{padding:22px}.markdown-body img[align=right]{margin-left:18px}.website,.badge{display:inline-block;font:11px/20px Arial;color:white;background:#555;padding-left:6px;border-radius:4px;overflow:hidden}.website{background:#ffba39;letter-spacing:1px;font-weight:bold;color:#17130e;padding:5px 12px}.badge b{display:inline-block;background:#a7610a;padding:0 6px;margin-left:6px}
aside h3{margin-top:0}aside p{font-size:16px}i{display:inline-block;padding:3px 9px;border-radius:18px;background:#121d2f;color:#58a6ff;font:600 12px/1.5 "Segoe UI",sans-serif;margin-bottom:5px}hr{border:none;border-top:1px solid #3d444d;margin:22px 0}.pin{padding:17px}
@media(max-width:900px){main,.person{grid-template-columns:1fr}main:not(.person) aside{display:none}.avatar{width:88px;float:left;margin-right:18px}.entry span{display:none}.entry a{width:auto}.markdown-body,.person .markdown-body{padding:16px}.markdown-body img[align=right]{float:none;display:block;margin:10px auto}.headline .right{font-size:12px}.entry b{margin-left:auto}}
</style>
<div class="notice">LOCAL PREVIEW · ${profile?(after?'Proposed profile after launch':'Proposed profile before launch'):'GitHub-style layout and placeholder badges'} · No public changes</div>
<header><div class="crumb"><img src="${profile?'avatar.svg':'site/mark.svg'}" alt=""> ${user} ${profile?'':' / <b>ZeRoFrames</b>'}</div>
<nav>${profile?'<b>Overview</b><a href="https://github.com/ZeRo002YT?tab=repositories">Repositories</a><span>Projects</span><span>Stars</span>':'<b>〈〉 Code</b><span>Issues</span><span>Pull requests</span><span>Actions</span><span>Projects</span><span>Security</span><span>Insights</span>'}</nav></header>
${profile?person():repo()}</html>`
writeFileSync(folder+(after?'AFTER-LAUNCH.html':home),markup)
console.log('Built',folder+(after?'AFTER-LAUNCH.html':home))
