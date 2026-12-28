import fs from 'node:fs'
import {projectPath} from './paths.mjs'

// Replace the platform packages' chmod hooks while keeping npm scripts disabled.
if(process.platform!=='win32'){
  for(const bin of ['ffmpeg','ffprobe']){
    const file=projectPath('node_modules/@'+bin+'-installer/'+process.platform+'-'+process.arch+'/'+bin)
    if(!fs.lstatSync(file).isFile())throw Error('Expected media executable')
    fs.chmodSync(file,0o755)
  }
}
