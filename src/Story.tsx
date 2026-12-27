import React from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile} from 'remotion';
import {SubtitleOverlay,SubtitleBeat} from './engine/SubtitleOverlay';
type Shot={zeroPose?:string,zeroSide?:string,start:number,length:number,src:string,label?:string,diagram?:{x:number,y:number,text:string}[]};
export const defaults={style:'A',frames:30,shots:[] as Shot[],beats:[] as SubtitleBeat[],mix:'',subtitles:'legacy',title:''};
export const Story:React.FC<typeof defaults> = ({shots,beats,style,mix,subtitles,title})=>
 <AbsoluteFill style={{background:'#101116',fontFamily:'Montserrat',fontWeight:900}}>
 {shots.map(s=><Sequence key={s.start} from={s.start} durationInFrames={s.length}>
 <OffthreadVideo muted src={staticFile(s.src)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
 {s.zeroPose && <Img src={staticFile(s.zeroPose)} style={{position:'absolute',bottom:'21%',width:'26%',maxHeight:'46%',objectFit:'contain',[s.zeroSide??'left']:'4%'}}/>}
 {(style==='B' ? title : s.label) && <div style={{position:'absolute',top:'9%',left:'50%',transform:'translateX(-50%)',width:'max-content',maxWidth:'86%',textAlign:'center',padding:'10px 22px',fontSize:42,background:style==='B'?'#ffdc29':'#102338dd',color:style==='B'?'black':'white',borderRadius:12}}>{style==='B'?title:s.label}</div>}
 {subtitles==='editorial' && s.diagram?.map(d=><div key={d.text} style={{position:'absolute',left:d.x+'%',top:d.y+'%',maxWidth:'45%',fontSize:35,padding:12,borderLeft:'6px solid #65ffda',background:'#0e203ae6',color:'white'}}>{d.text}</div>)}
 </Sequence>)}
 {mix && <Audio src={staticFile(mix)}/>}
 <SubtitleOverlay beats={beats} preset={subtitles}/>
 </AbsoluteFill>;
