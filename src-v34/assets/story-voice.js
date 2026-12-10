'use strict';
let storyVoicePackV35=null,storyVoiceLoadV35=null,storyAudioSourceV35=null,storyVoiceTokenV35=0;
function storyVoiceKeyV35(line){return line[0]+'\n'+line[1];}
function storyLoadVoicesV35(){
 if(storyVoiceLoadV35||!storyVoiceV35)return;
 storyVoiceLoadV35=fetch(document.getElementById('story-voice-data').dataset.src).then(async res=>{if(!res.ok)throw Error('voice pack unavailable');const buf=await res.arrayBuffer(),size=new DataView(buf).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,size)));storyVoicePackV35={buf,start:size+4,clips:meta.clips};document.getElementById('storyAudioStatus').textContent='AI 합성 한국어 음성 · Supertonic';}).catch(()=>{document.getElementById('storyAudioStatus').textContent='한국어 시스템 음성 사용';}).finally(()=>{storyVoiceLoadingV35=false;});
 storyVoiceLoadingV35=true;storyVoiceRequestedAtV35=performance.now();
}
let storyVoiceLoadingV35=false,storyVoiceRequestedAtV35=0;
function storyVoiceDurationV35(line){return storyVoicePackV35?.clips[storyVoiceKeyV35(line)]?.[2]||0;}
function storyStopAudioV35(){storyVoiceTokenV35++;if(storyAudioSourceV35){try{storyAudioSourceV35.stop();storyAudioSourceV35.disconnect();}catch(_){}storyAudioSourceV35=null;}}
function storyPlayClipV35(line,fallback){const clip=storyVoicePackV35?.clips[storyVoiceKeyV35(line)];if(!clip||!audioCtx||audioCtx.state!=='running')return false;const token=storyVoiceTokenV35,pack=storyVoicePackV35;
 audioCtx.decodeAudioData(pack.buf.slice(pack.start+clip[0],pack.start+clip[0]+clip[1])).then(buffer=>{if(token!==storyVoiceTokenV35||!running||!stActive()||!storyVoiceV35||!audioEnabled)return;const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();source.buffer=buffer;gain.gain.value=.90;source.connect(gain);gain.connect(audioCtx.destination);storyAudioSourceV35=source;source.onended=()=>{source.disconnect();gain.disconnect();if(storyAudioSourceV35===source)storyAudioSourceV35=null;};source.start();}).catch(()=>{if(token===storyVoiceTokenV35)fallback(line);});return true;
}
