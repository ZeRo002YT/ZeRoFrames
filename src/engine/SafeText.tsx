import React, {useLayoutEffect, useRef} from 'react';
import {delayRender, continueRender, cancelRender} from 'remotion';

type Box = {x:number; y:number; width:number; height:number};
type Props = React.PropsWithChildren<{
  box: Box;
  kind: 'title' | 'diagram' | 'caption';
  style: React.CSSProperties;
  size: number;
  scale?: number;
}>;

// Fit the actual font, including highlights, padding and long unbroken words.
// Reserve room for the largest animated pop even on frames with a smaller scale.
export function SafeText({box,kind,style,size,scale=1,children}: Props) {
  const ref=useRef<HTMLDivElement>(null);
  const caption=kind==='caption';
  useLayoutEffect(()=>{
    const el=ref.current!;
    const parent=el.parentElement!;
    const handle=delayRender('Fit '+kind+' inside vertical video margins');
    let disposed=false;
    document.fonts.ready.then(()=>{
      if(disposed)return;
      const room=caption ? (parent.clientHeight-40)/1.04 : parent.clientHeight-12;
      let px=size;
      el.style.fontSize=px+'px';
      while(el.offsetHeight>room || el.scrollWidth>el.clientWidth+1){
        px-=1;
        if(px<24)throw Error('Shorten this '+kind+' to fit the safe area: '+el.textContent?.slice(0,48));
        el.style.fontSize=px+'px';
      }
      continueRender(handle);
    }).catch(cancelRender);
    return ()=>{disposed=true;continueRender(handle)};
  },[box.height,box.width,caption,kind,size,children,style]);
  return <div data-safe-text={kind} style={{
    position:'absolute',left:box.x+'%',top:box.y+'%',width:box.width+'%',height:box.height+'%',
    display:'flex',alignItems:'center',justifyContent:kind==='diagram'?'flex-start':'center',
    overflow:'hidden',pointerEvents:'none',
  }}>
    <div ref={ref} style={{
      ...style,boxSizing:'border-box',width:'max-content',maxWidth:caption?'90%':'100%',
      flexShrink:0,overflowWrap:'anywhere',fontSize:size,transform:'scale('+scale+')',
    }}>{children}</div>
  </div>;
}
