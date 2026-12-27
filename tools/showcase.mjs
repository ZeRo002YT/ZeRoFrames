import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {marked} from 'marked'

// Build a local reading copy from project documents. Never serve the project tree.
const read = file => readFileSync(file,'utf8')
const main = marked.parse(read('README.md')).replace(/<h2>([^<]+)<\/h2>/g,(_,t)=>'<h2 id="'+t.toLowerCase().replaceAll(' ','-')+'">'+t+'</h2>').replace(/<a href="https:\/\/github.com\/ZeRo002YT\/ZeRoFrames\/(actions|releases)[^"]*"><img[^>]*><\/a>/g,'')
  .replace(/<a href="LICENSE"><img[^>]*><\/a>|<img src="https:\/\/img.shields.io[^>]*>/g,'')
  .replace(/href="docs\/(skills|stories|resources).md"/g,'href="#$1"')
const player=existsSync('out/showcase.mp4')?'<details><summary>Play the original video locally</summary><video controls preload="none" width="306" src="out/showcase.mp4"></video></details>':''
const sections=['resources','skills','stories'].map(name=>
  '<section id="'+name+'">'+marked.parse(read('docs/'+name+'.md'))
    .replaceAll('href="../','href="').replaceAll('href="README.md"','href="#top"')
    .replace(/href="(skills|stories|resources).md"/g,'href="#$1"')+'</section>').join('')
writeFileSync('REVIEW.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src 'self' file:; img-src 'self' file: data:; style-src 'unsafe-inline'">
<title>ZeRoFrames · Repository review</title>
<style>
*{box-sizing:border-box}body{background:#0b1018;color:#d6deeb;margin:0 auto;padding:28px 5%;max-width:1080px;font:16px/1.62 system-ui}
header{display:flex;justify-content:space-between;align-items:center;color:#79f5cc;letter-spacing:2px;font: bold 13px monospace;margin-bottom:24px}
h1,h2,h3{color:#fff;line-height:1.22;letter-spacing:-.03em}h2,section{border-top:1px solid #2a3949;padding-top:28px;margin-top:38px}
a{color:#77e8cc;text-underline-offset:4px}img{max-width:100%;border-radius:12px}img[align=right]{margin:0 0 26px 30px}
pre,code{background:#152131;border-radius:6px;font-size:.94em}pre{padding:18px;overflow:auto}code{padding:3px 5px}
table{width:100%;border-collapse:collapse}td,th{padding:12px 16px;border:1px solid #283747;text-align:left;overflow-wrap:anywhere}th{color:white;background:#14212f}
td:first-child{min-width:130px}li{margin:.5em 0}section{clear:both}summary{cursor:pointer;color:#79f5cc}
@media(max-width:650px){img[align=right]{display:block;float:none;margin:auto}body{font-size:14px}td,th{padding:8px}table{display:block;overflow:auto}}
</style><body id="top"><header><span>ZeRo002YT / ZEROFRAMES</span><span>LOCAL REVIEW</span></header>${main.replace('<br clear="right">','<br clear="right">'+player)}${sections}</body></html>`)
console.log('Open REVIEW.html locally.')
