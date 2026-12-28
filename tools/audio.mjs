import {inputOptions} from './paths.mjs'
import fs from 'node:fs'
import {dictionary} from 'cmu-pronouncing-dictionary'
export function cues(words,offset=0){
 return words.flatMap(w=>{
  const key=w.word.toLowerCase().replace(/[^a-z']/g,'')
  const phones=(w.phones||dictionary[key]||'UNK').replace(/\d/g,'').split(' ')
  return phones.map((phone,i)=>{
   const viseme=Object.entries({closed:'P B M',bite:'F V',round:'OW OY UW UH W AO',wide:'IY IH EY EH Y',open:'AE AA AH AW AY ER',tongue:'TH DH L T D N',rest:'UNK'}).find(([,list])=>list.split(' ').includes(phone))?.[0]||'teeth'
   const at=n=>Math.round(30*(offset+w.start+(w.end-w.start)*n/phones.length))
   return {word:w.word,phone,viseme,start:at(i),end:at(i+1)}
  })
 })
}
export function mix(run,ff,s,out){
 const args=['-v','error','-n'], filters=[], tracks=[]
 function add(path,at,duration,volume,loop=false){
  if(!path||!fs.existsSync(path)||![at,duration,volume].every(Number.isFinite)||at<0||duration<=0||volume<0)throw Error('Invalid audio event '+path)
  const i=tracks.length
  if(loop)args.push('-stream_loop','-1')
  args.push(...inputOptions,'-i',path)
  filters.push('['+i+':a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration='+duration+',asetpts=PTS-STARTPTS,volume='+volume+',adelay='+Math.round(at*1000)+'|'+Math.round(at*1000)+',apad,atrim=duration='+s.seconds+'[t'+i+']')
  tracks.push('[t'+i+']')
 }
 add(s.voice,s.offset||0,s.seconds,1)
 if(s.music){
  add(s.music,0,s.seconds,s.musicGain??0.17,true)
  filters.push('[t0]asplit[vo][key]','[t1][key]sidechaincompress=threshold=0.025:ratio=6:attack=15:release=300[bed]')
  tracks.splice(0,2,'[vo]','[bed]')
 }
 for(const shot of s.shots){
  if(shot.ambience)add(shot.ambience,shot.in,shot.out-shot.in,shot.ambienceGain??0.08,true)
  for(const e of shot.events||[])if(e.sound)add(e.sound,shot.in+e.at,shot.out-shot.in-e.at,e.gain??0.35)
 }
 // Restore amix's fixed input averaging before loudness metering.
 filters.push(tracks.join('')+'amix=inputs='+tracks.length+':duration=first,volume='+tracks.length+',loudnorm=I=-16:LRA=9:TP=-2,aresample=48000,alimiter=limit=0.89:level=0[m]')
 run(ff,[...args,'-filter_complex',filters.join(';'),'-map','[m]','-c:a','pcm_s16le',out])
}
