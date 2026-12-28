import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {clean} from './sanitize.mjs'
import {marked} from 'marked'

// Build a local reading copy from project documents. Never serve the project tree.
const read = file => readFileSync(file,'utf8')
const main = marked.parse(read('README.md')).replace(/<a href="https:\/\/zero002yt.github.io\/ZeRoFrames\/"><img[^>]*><\/a>/,'<a href="pages-preview/index.html">Visit the website ↗</a>').replace(/<h2>([^<]+)<\/h2>/g,(_,t)=>'<h2 id="'+t.toLowerCase().replaceAll(' ','-')+'">'+t+'</h2>').replace(/<a href="https:\/\/github.com\/ZeRo002YT\/ZeRoFrames\/(actions|releases)[^"]*"><img[^>]*><\/a>/g,'')
  .replace(/<a href="LICENSE"><img[^>]*><\/a>|<img src="https:\/\/img.shields.io[^>]*>/g,'')
  .replace(/href="docs\/(skills|stories|resources|connections).md"/g,'href="#$1"')
const player=existsSync('out/showcase.mp4')?'<details><summary>Play the original video locally</summary><video controls preload="none" width="306" src="out/showcase.mp4"></video></details>':''
const sections=['resources','skills','stories','connections'].map(name=>
  '<section id="'+name+'">'+marked.parse(read('docs/'+name+'.md'))
    .replaceAll('href="../','href="').replaceAll('href="README.md"','href="#top"')
    .replace(/href="(skills|stories|resources|connections).md"/g,'href="#$1"')+'</section>').join('')
writeFileSync('REVIEW.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src 'self' file:; img-src 'self' file: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>ZeRoFrames · Repository review</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:28px;color-scheme:dark}
body{margin:0 auto;padding:0 4% 72px;max-width:1130px;background:radial-gradient(ellipse at top,#382210,transparent 840px) no-repeat,#110f0e;color:#e5ded3;font:16px/1.68 "Segoe UI",system-ui,sans-serif;overflow-wrap:anywhere}
body>p:first-child{margin:0 -3% 30px}body>p:first-child img{border-radius:0 0 24px 24px;display:block;box-shadow:0 24px 64px #0005}
h1,h2,h3{color:#fff6e2;line-height:1.17;letter-spacing:-.035em;text-wrap:balance}
h1{font-size:clamp(37px,5vw,54px);margin:0 0 12px}h2,section{border-top:1px solid #ffca6829;padding-top:32px;margin-top:46px}
h2{font-size:clamp(27px,3.5vw,35px)}h2:before{content:'';display:inline-block;width:7px;height:.81em;background:linear-gradient(#ffde53,#ff7928);border-radius:6px;margin-right:14px}
h3{font-size:22px;margin:30px 0 12px;color:#ffd070}strong{color:#fff4d9}a{color:#ffbf50;text-decoration-color:#ffb23570;text-underline-offset:4px;transition:color .2s}a:hover{color:#fff2bc}
img,video{max-width:100%;border-radius:16px}img[align=right]{margin:0 0 26px 34px}video{display:block;margin:14px auto}
blockquote,pre,details{margin:20px 0;padding:16px 24px;background:linear-gradient(105deg,#302315,#201c18);border:1px solid #ffbf482b;border-radius:14px}
blockquote{border-left:4px solid #ffa833;color:#ffefd3}blockquote p:first-child{margin-top:0}blockquote p:last-child{margin-bottom:0}
pre,code{background:#24201b;border-radius:7px;font:14px/1.65 Consolas,monospace;color:#ffda81}pre{overflow:auto;border-radius:12px}code{padding:3px 5px}pre code{padding:0}
table{width:100%;border-collapse:separate;border-spacing:0;background:#1b1815;border-radius:14px;border:1px solid #ffcd7720;overflow:hidden}
td,th{padding:13px 17px;text-align:left;vertical-align:top}td{border-top:1px solid #ffffff10}th{color:#ffd66a;background:#302415}
td:first-child{min-width:134px}li{margin:.58em 0}li::marker{color:#ffa534}section{clear:both}summary{cursor:pointer;font-weight:600;color:#ffcf54}
@media(max-width:650px){img[align=right]{display:block;float:none;margin:0 auto 24px}body{font-size:15px}td,th{padding:10px}table{display:block;overflow:auto}blockquote,pre{padding:14px}td:first-child{min-width:94px}}
.character-pair{display:table;table-layout:fixed}
.character-pair th{text-align:center;vertical-align:middle}
.character-pair td{padding:5px;vertical-align:middle;min-width:0}
.character-pair img{width:100%;display:block;border-radius:8px}
@media(max-width:650px){.character-pair th{padding:8px 3px;font-size:13px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}

</style><body id="top">${clean(main).replace(/<br clear="right"\s*\/?>/,'<br clear="right">'+player)}${clean(sections)}</body></html>`)
console.log('Open REVIEW.html locally.')
