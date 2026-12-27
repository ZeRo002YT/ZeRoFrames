// All coordinates are percentages of the 9:16 composition, before preview scaling.
export const safe = Object.freeze({left:10, right:78, top:15, bottom:65})
export const titleBox = {x: safe.left, y: safe.top, width:68, height:11}
const clamp = (v,low,high) => Math.max(low,Math.min(high,Number.isFinite(v)?v:low))
export function diagramBox(x,y) {
  const width=34, height=10
  return {x:clamp(x,safe.left,safe.right-width),y:clamp(y,safe.top,safe.bottom-height),width,height}
}
export function captionBox(zone) {
  const y = zone==='upper' ? 27 : zone==='lower' ? 49 : zone==='bottom' ? 50 : 48
  return {x:safe.left,y,width:safe.right-safe.left,height:15}
}
