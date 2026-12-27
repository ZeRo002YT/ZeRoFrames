const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const local=location.protocol==='file:' && document.body.hasAttribute('data-local-review')
if(local){
  $('#download').href='../../ZeRoFrames-review.zip'
  $('.repo').href='../GITHUB.html'
  const links=all('footer a')
  links[1].href='../GITHUB.html#make-a-story'
  links[2].href='../REVIEW.html#resources'
  links[3].href='../LICENSE'
}
const animate=el=>{
  if(!motion.matches)el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
}
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){animate(entry.target);observer.unobserve(entry.target)}
}),{threshold:0.08})
all('.reveal').forEach(el=>observer.observe(el))
for(let n=0;n<28;n++){
  const star=document.createElement('i')
  star.style.cssText='left:'+Math.random()*96+'%;top:'+(15+Math.random()*85)+'%;animation-delay:-'+Math.random()*9+'s;animation-duration:'+(5+Math.random()*6)+'s'
  $('.sparks').append(star)
}
function menu(open){
  $('#menu').classList.toggle('open',open)
  $('#burger').setAttribute('aria-expanded',String(open))
  $('#burger').textContent=open?'×':'☰'
}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('open'))
$('#menu').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const viewer=$('#viewer'),dialog=$('dialog')
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>viewer.replaceChildren()
const film='https://www.youtube.com/shorts/MLga68-hC9A'
all('.watch').forEach(button=>button.onclick=()=>{
  const player=document.createElement(local?'video':'iframe')
  if(local){
    player.src='../out/showcase.mp4';player.controls=true;player.playsInline=true
  }else{
    player.title='The Shrimp That Shoots an 8,500°F Bubble'
    player.allow='autoplay; encrypted-media; picture-in-picture'
    player.allowFullscreen=true
    player.src='https://www.youtube-nocookie.com/embed/MLga68-hC9A?autoplay=1&playsinline=1'
  }
  const link=document.createElement('a');link.href=film;link.textContent='Watch on YouTube ↗'
  viewer.replaceChildren(player,link);dialog.showModal()
  if(local)player.play().catch(()=>{})
})
const panels=[
  ['Character study','deadpan-model.png','3D model and face detail'],
  ['Physics demo','demo.gif','Bouncing ball test'],
  ['Vertical text layout','text-safe-area.png','Margins for captions and interface controls'],
  ['Render dashboard','monitor.png','Render status and job history'],
  ['Character study','deadpan-turnaround.png','Original 2D character turnaround']
]
function select(selector,index){
  all(selector).forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)))
}
function panel(i){
  const [name,src,alt]=panels[i]
  $('#sample').src='assets/'+src;$('#sample').alt=alt;$('#panelTitle').textContent=name
  $('#compare').hidden=i!==0&&i!==4
  select('.choices button',i===4?0:i);select('#compare button',i===4?0:1)
  animate($('#sample'))
}
all('.choices button').forEach((button,i)=>button.onclick=()=>panel(i))
all('#compare button').forEach((button,i)=>button.onclick=()=>panel(i?0:4))
$('.expand').onclick=()=>{
  const img=new Image();img.src=$('#sample').src;img.alt=$('#sample').alt
  viewer.replaceChildren(img);dialog.showModal()
}
const takes=[
  'Trace the flight from Guam to Hawaii on a globe. Hold on both local clocks as the plane crosses the International Date Line.',
  'A passenger starts the countdown. Cut to the clock changing years in reverse. Freeze on a confused grin as the confetti falls.',
  'Follow a Boeing 777 through illuminated clouds above tropical fireworks. Push toward a passenger window and reveal Ethan checking the time on his phone.'
]
function choose(i){
  const style='ABZ'[i]
  select('.modes button',i)
  $('#styleLabel').textContent='STYLE '+style+' · OPENING SHOT'
  $('#prompt').textContent='Use Style '+style+' for the opening of a 9:16 short. '+takes[i]+' Show me the shot plan before rendering.'
  animate($('#prompt'))
}
all('.modes button').forEach((button,i)=>button.onclick=()=>choose(i))
choose(2)
all('.copy').forEach(button=>button.onclick=async()=>{
  const target=document.getElementById(button.dataset.copy)
  const label=button.querySelector('span')
  try{await navigator.clipboard.writeText(target.textContent);label.textContent='Copied'}
  catch{
    const range=document.createRange();range.selectNodeContents(target)
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
    label.textContent='Text selected'
  }
  setTimeout(()=>label.textContent=target.id==='cmd'?'Copy':'Copy prompt',1900)
})
