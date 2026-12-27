const fs=require('node:fs');
const [ref,render]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
function check(a,b){
 if(!a?.view || a.view!==b?.view || !(a.height>0 && Number.isFinite(a.height)) || a.height!==b.height) throw Error('Use matching views and the same reference height in pixels');
 if(!a.points || !Object.keys(a.points).length) throw Error('Missing points');
 for(const [k,p] of Object.entries(a.points)){
 if(!Object.hasOwn(b.points,k)||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)) throw Error('Check point '+k)
 }
}
check(ref,render);check(render,ref);
const rows=Object.entries(ref.points).map(([name,[x,y]])=>{
 const [u,v]=render.points[name],dx=u-x,dy=v-y;
 return {name,dx,dy,percentOfReferenceHeight:100*Math.hypot(dx,dy)/ref.height}
}).sort((a,b)=>b.percentOfReferenceHeight-a.percentOfReferenceHeight);
console.log(JSON.stringify({view:ref.view,rows},null,2));
