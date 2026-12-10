"""Generate only original fictional Korean dialogue using licensed synthetic voice styles.
Supertonic-3: https://huggingface.co/Supertone/supertonic-3 (OpenRAIL-M).
The model itself is not shipped. Speech is labeled AI-generated in the game."""
import json, pathlib, struct, subprocess, tempfile, os
from supertonic import TTS
from pathlib import Path
src=Path('src-v34/assets')
node=r"""const {STORY_EPISODES_V35:E,STORY_ORIGIN_V35:O,STORY_ENDINGS_V35:Z}=require('./src-v34/assets/story-data.js');const lines=[];for(const e of E){lines.push(['survivor',e.opening[0]], [e.closing[0].startsWith('감염체:')?'infected':'survivor',e.closing[0].replace(/^감염체: /,'')]);for(const t of e.tasks)lines.push(['archive',t.bodyKo]);}for(const t of O)lines.push(['archive',t.bodyKo]);for(const z of Object.values(Z))for(const l of z.lines)lines.push(l.slice(0,2));console.log(JSON.stringify(lines));"""
lines=json.loads(subprocess.check_output(['node','-e',node],text=True))
lines += [
['system','격리 프로토콜이 활성화되었습니다. 최종 격리까지 10분.'],
['system','연구 책임자님. 기억 복원 프로토콜이 활성화되었습니다.'],
['system','다음 기억의 위치를 화면에서 확인하십시오.'],
['system','기억 동기화 완료. 다음 기록으로 이동합니다.'],
['system','현장 작업 완료. 다음 위치를 확인하십시오.'],
['system','동일한 생체 신호가 다시 확인되었습니다.'],
['infected','또 돌아왔군... 이번에는 기억해.'],
['survivor','모든 기억을 되찾았어. 이번에는 볼코프를 치료하고 도킹 구역으로 간다.'],
['system','네 잠금장치 해제. 세 재료 조합. 감염체 치료 후 최종 선택.'],
['infected','알렉세이... 내 이름은 알렉세이야.']]
lines=list(dict.fromkeys(tuple(x) for x in lines))
tts=TTS(auto_download=True)
styles={k:tts.get_voice_style(v) for k,v in {'survivor':'M1','infected':'M3','system':'F2','archive':'M2'}.items()}
blob=bytearray();clips={}
with tempfile.TemporaryDirectory() as tmp:
    wav=Path(tmp)/'line.wav';ogg=Path(tmp)/'line.ogg'
    for j,(speaker,text) in enumerate(lines):
        audio,_=tts.synthesize(text,voice_style=styles[speaker],lang='ko',total_steps=8,speed=.88 if speaker=='infected' else 1.02)
        tts.save_audio(audio,str(wav))
        filters={'infected':'asetrate=34400,aresample=44100,atempo=1.07,highpass=f=60,lowpass=f=3600,aecho=0.8:0.6:70|180:0.25|0.12,tremolo=f=13:d=0.30,alimiter=limit=0.9','system':'highpass=f=180,lowpass=f=4400,acompressor=threshold=0.1:ratio=2.5','survivor':'highpass=f=65,acompressor=threshold=0.12:ratio=2','archive':'highpass=f=110,lowpass=f=6200'}
        subprocess.run(['ffmpeg','-y','-v','error','-i',str(wav),'-af',filters[speaker],'-ar','24000','-ac','1','-c:a','libopus','-b:a','32k',str(ogg)],check=True)
        duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(ogg)],text=True))
        data=ogg.read_bytes();clips[speaker+'\n'+text]=[len(blob),len(data),round(duration,3)];blob.extend(data)
        if j%10==0: print('VOICE',j+1,'/',len(lines),flush=True)
meta=json.dumps({'clips':clips,'source':'Supertonic-3 / generated fictional voices','license':'OpenRAIL-M','encoding':'ogg/opus'},ensure_ascii=False,separators=(',',':')).encode()
out=struct.pack('<I',len(meta))+meta+blob
assert len(clips)>=100 and len(out)<8_000_000
(src/'story-voice.bin').write_bytes(out)
print('STORY VOICE PACK',len(clips),'clips',len(out),'bytes',flush=True)
