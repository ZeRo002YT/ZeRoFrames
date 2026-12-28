import {inputOptions} from './paths.mjs'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
export function quality(file,inspect,ff,frames,mode){
 const {streams,format}=inspect(file),v=streams.find(t=>t.codec_type==='video'),a=streams.find(t=>t.codec_type==='audio')
 const errors=[],warnings=[]
 if(!v||v.width*16!==v.height*9||v.r_frame_rate!=='30/1'||(mode&&v.height!==(mode==='preview'?960:1920)))errors.push('Unexpected picture size or frame rate')
 if(frames&&+v?.nb_frames!==frames)errors.push('Frame count differs from plan')
 if(!a)errors.push('Missing audio')
 if(a&&Math.abs(+a.duration-Number(v?.duration))>.15)warnings.push('Audio/video duration mismatch')
 const r=spawnSync(ff,['-hide_banner','-nostats',...inputOptions,'-i',file,'-vf','scale=180:320,blackdetect=d=0.25:pix_th=0.06,freezedetect=n=-45dB:d=1','-af','silencedetect=n=-50dB:d=2,volumedetect','-f','null','-'],{encoding:'utf8',windowsHide:true})
 if(r.error)throw r.error
 if(r.status!==0)errors.push('Decode or filter failure: '+r.stderr.slice(-350))
 warnings.push(...r.stderr.split('\n').filter(x=>/black_start|freeze_start|silence_start/.test(x)))
 const peak=Number(r.stderr.match(/max_volume: ([-.\d]+)/)?.[1])
 if(peak>=-0.1)warnings.push('Check peak headroom')
 if(a&&(!Number.isFinite(peak)||peak< -65))errors.push('Silent or unreadable audio')
 const report={file,seconds:+format.duration,peak,errors,warnings}
 fs.writeFileSync('out/'+file.split(/[\\/]/).pop()+'.'+Date.now()+'.qa.json',JSON.stringify(report,null,2),{flag:'wx'})
 console.log(report)
 if(errors.length)process.exitCode=1
}
