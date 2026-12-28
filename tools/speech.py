import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
model=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=4,download_root='.models',local_files_only=False)
pcm=subprocess.check_output([sys.argv[3],'-v','error','-protocol_whitelist','file','-format_whitelist','wav,mp3,mov,matroska,webm,ogg,aac,aiff,flac','-i',sys.argv[1],'-ar','16000','-ac','1','-f','f32le','-'])
segments,_=model.transcribe(np.frombuffer(pcm,dtype=np.float32).copy(),word_timestamps=True,language='en',beam_size=3)
words=[dict(word=w.word.strip(),start=w.start,end=w.end,confidence=w.probability) for s in segments for w in s.words]
if not words: raise ValueError('No words detected')
with open(sys.argv[2],'x',encoding='utf8') as f: json.dump(words,f,indent=2)
