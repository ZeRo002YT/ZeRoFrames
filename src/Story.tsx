import React from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile} from 'remotion';
import {SubtitleOverlay,SubtitleBeat} from './engine/SubtitleOverlay';
import {SafeText} from './engine/SafeText';
import {diagramBox,titleBox} from './engine/safeArea.mjs';
type Shot={zeroPose?:string,zeroSide?:string,start:number,length:number,src:string,label?:string,diagram?:{x:number,y:number,text:string}[]};
export const defaults={style:'A',frames:30,shots:[] as Shot[],beats:[] as SubtitleBeat[],mix:'',subtitles:'legacy',title:''};
export const Story:React.FC<typeof defaults> = ({shots,beats,style,mix,subtitles,title})=>
 <AbsoluteFill style={{background:'#101116',fontFamily:'Montserrat',fontWeight:900}}>
 {shots.map(s=><Sequence key={s.start} from={s.start} durationInFrames={s.length}>
 <OffthreadVideo muted src={staticFile(s.src)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
 {s.zeroPose && <Img src={staticFile(s.zeroPose)} style={{position:'absolute',bottom:'21%',width:'26%',maxHeight:'46%',objectFit:'contain',[s.zeroSide??'left']:'4%'}}/>}
 {(style==='B' ? title : s.label) && <SafeText kind="title" box={titleBox} size={42} style={{textAlign:'center',padding:'10px 22px',background:style==='B'?'#ffdc29':'#102338dd',color:style==='B'?'black':'white',borderRadius:12}}>{style==='B'?title:s.label}</SafeText>}
 {subtitles==='editorial' && s.diagram?.map(d=><SafeText key={d.text} kind="diagram" box={diagramBox(d.x,d.y)} size={35} style={{padding:12,borderLeft:'6px solid #65ffda',background:'#0e203ae6',color:'white'}}>{d.text}</SafeText>)}
 </Sequence>)}
 {mix && <Audio src={staticFile(mix)}/>}
 <SubtitleOverlay beats={beats} preset={subtitles}/>
 </AbsoluteFill>;
