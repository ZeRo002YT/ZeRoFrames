import fs from 'node:fs'
import path from 'node:path'

// Apply the same portable rules before any filesystem access, including on Unix.
export function projectPath(file, extensions, creating=false) {
  if(typeof file!=='string'||!file||file.startsWith('-')||file.includes('\\')||/[:\x00-\x1f]/.test(file))
    throw Error('Expected a project-relative path')
  const parts=file.replace(/^\.\//,'').split('/')
  if(parts.some(p=>!p||p.startsWith('.')||/[. ]$/.test(p)||/^(?:nul|aux|prn|con|com\d|lpt\d)(?:\.|$)/i.test(p))||
     extensions&&!extensions.test(path.extname(file)))throw Error('Invalid project path or file type')
  let current=process.cwd()
  for(const part of parts){
    current=path.join(current,part)
    const st=fs.lstatSync(current,{throwIfNoEntry:false})
    if(!st&&creating)continue
    if(!st)throw Error((file.endsWith('.blend')?'Missing Blender source ':'Missing input ')+file)
    if(st.isSymbolicLink() || (st.isFile()&&st.nlink>1))throw Error('Refusing linked path '+file)
    if(current===path.resolve(file)&&extensions&&!st.isFile())throw Error('Expected a regular file')
  }
  return file
}
export const media=f=>projectPath(f,/^\.(?:mp4|mov|m4a|wav|mp3|aac|flac|ogg|opus|webm|mkv|aif|aiff)$/i)
export const inputOptions=['-protocol_whitelist','file','-format_whitelist','wav,mp3,mov,matroska,webm,ogg,aac,aiff,flac']
