const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let motionOn=!motion.matches
const motionButton=$('#motion')
const ruler=$('.ruler')
let elapsed=0, previous=null, frameRequest, visible=false
function clock(now){
  if(previous!==null) elapsed=(elapsed+now-previous)%16000
  previous=now
  const frame=Math.floor(elapsed*30/1000)
  const pad=n=>String(n).padStart(2,'0')
  $('#timecode').textContent='00:'+pad(Math.floor(frame/30))+':'+pad(frame%30)
  ruler.style.setProperty('--position',(frame/480*99)+'%')
  frameRequest=requestAnimationFrame(clock)
}
function syncClock(){
  cancelAnimationFrame(frameRequest)
  previous=null
  if(visible && motionOn && !document.hidden)frameRequest=requestAnimationFrame(clock)
}
function setMotion(on){
  motionOn=on
  document.documentElement.dataset.motion=on?'on':'off'
  const action=on?'Pause motion':'Play motion'
  motionButton.title=action
  motionButton.setAttribute('aria-label',action)
  motionButton.querySelector('path').setAttribute('d',on?'M8 5v14M16 5v14':'M6 4v16l13-8Z')
  syncClock()
}
setMotion(motionOn)
motionButton.onclick=()=>setMotion(!motionOn)
motion.addEventListener('change',()=>setMotion(!motion.matches))
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  syncClock()
}).observe(ruler)
document.addEventListener('visibilitychange',syncClock)

// The contact glow starts at the pointer. Keyboard activation starts in the center.
function feedback(event){
  const control=event.target.closest('button, a')
  if(!control)return
  if(!motionOn){pulse(control);return}
  const rect=control.getBoundingClientRect()
  const x=event.type==='pointerdown'?event.clientX-rect.left:rect.width/2
  const y=event.type==='pointerdown'?event.clientY-rect.top:rect.height/2
  const size=Math.min(360,Math.hypot(rect.width,rect.height)*1.7)
  const ring=document.createElement('span')
  ring.className='touch-glow'
  ring.setAttribute('aria-hidden','true')
  Object.assign(ring.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px'})
  control.append(ring)
  ring.animate([{transform:'scale(.02)',opacity:.76},{transform:'scale(1)',opacity:0}],{duration:520,easing:'cubic-bezier(.17,.72,.34,1)'}).finished.finally(()=>ring.remove())
  control.animate([{scale:'1'},{scale:rect.width>340?'.985':'.955',offset:.3},{scale:'1.012',offset:.75},{scale:'1'}],{duration:320,easing:'ease-out'})
}
document.addEventListener('pointerdown',e=>{if(e.button===0)feedback(e)})
document.addEventListener('click',e=>{if(e.detail===0)feedback(e)})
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
  if(motionOn)el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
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
// Keep the previous image on screen until the requested one has decoded.
let requestId=0
let displayed=0
function pulse(control){
  control.getAnimations().filter(a=>a.id==='selection').forEach(a=>a.cancel())
  const frames=motionOn ? [
    {boxShadow:'inset 0 0 0 1px #ffbe3700',filter:'brightness(1)'},
    {boxShadow:'inset 0 0 0 2px #ffc14e',filter:'brightness(1.34)',offset:.24},
    {boxShadow:'inset 0 0 0 1px #ffbe3700',filter:'brightness(1)'}
  ] : [{filter:'brightness(1.22)'},{filter:'brightness(1)'}]
  control.animate(frames,{duration:motionOn?570:180,id:'selection'})
}
async function panel(i){
  const ticket=++requestId
  const [name,src,alt]=panels[i]
  const row=i===4?0:i
  const sample=$('#sample')
  const next=new Image()
  next.src='assets/'+src
  $('#panelTitle').textContent=name
  $('#compare').hidden=i!==0&&i!==4
  select('.choices button',row)
  select('#compare button',i===4?0:1)
  const active=all('.choices button')[row]
  pulse(active)
  if(row===0)pulse(all('#compare button')[i===4?0:1])
  if(motionOn){
    active.querySelector('small').animate([
      {transform:'translateX(-8px)',opacity:.2},
      {transform:'translateX(5px)',offset:.6},
      {transform:'translateX(0)',opacity:1}
    ],{duration:480,easing:'ease-out'})
  }
  try{await next.decode()}catch{
    if(ticket===requestId)$('#panelTitle').textContent='Preview unavailable'
    return
  }
  if(ticket!==requestId)return
  const direction=i>=displayed?1:-1
  $('.outgoing')?.remove()
  sample.getAnimations().forEach(a=>a.cancel())
  if(i!==displayed){
    const old=sample.cloneNode(false)
    old.removeAttribute('id')
    old.className='outgoing'
    old.setAttribute('aria-hidden','true')
    sample.after(old)
    const exit=motionOn?[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-direction*48)+'px) scale(.97)'}]:[{opacity:1},{opacity:0}]
    old.animate(exit,{duration:motionOn?380:180,easing:'ease-out',fill:'forwards'}).finished.then(()=>old.remove())
  }
  sample.src=next.src
  sample.alt=alt
  const enter=motionOn?[
    {opacity:0,transform:'translateX('+(direction*60)+'px) scale(.95)'},
    {opacity:1,transform:'translateX(0) scale(1)'}
  ]:[{opacity:.25},{opacity:1}]
  sample.animate(enter,{duration:motionOn?570:180,easing:'cubic-bezier(.2,.72,.24,1)'})
  displayed=i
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
  pulse(all('.modes button')[i])
  animate($('#prompt'))
}
all('.modes button').forEach((button,i)=>button.onclick=()=>choose(i))
choose(2)
all('.copy').forEach(button=>button.onclick=async()=>{
  const target=document.getElementById(button.dataset.copy)
  const label=button.querySelector('span:not(.touch-glow)')
  try{await navigator.clipboard.writeText(target.textContent);label.textContent='Copied'}
  catch{
    const range=document.createRange();range.selectNodeContents(target)
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
    label.textContent='Text selected'
  }
  button.classList.add('confirmed')
  clearTimeout(button.resetTimer)
  button.resetTimer=setTimeout(()=>{
    button.classList.remove('confirmed')
    label.textContent=target.id==='cmd'?'Copy':'Copy prompt'
  },1900)
})
