// Checks a measured narration package (narration.sync.json) against its script and cue map.
// The recordings made for the older calculator players keep these packages as their timing record;
// every lesson now plays through the shared Watch player.
const int=n=>Number.isSafeInteger(n)&&n>=0;
const rec=x=>x&&typeof x==="object"&&!Array.isArray(x);
const sha=/^[0-9a-f]{64}$/;
const name=/^narration(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?\.(?:mp3|ogg|m4a|wav)$/;
export function requiredPoints(cue){
 const w=cue.watch, end=w.sliderEndAtExtractionMs, times=[0,end];
 for(const a of w.captionCues||[]) times.push(a.startMs);
 for(const a of w.authoredTape||[])for(const k of a.keys||[])times.push(k.timeMs);
 for(const k of w.displayKeyStateChanges||[])if(k.keys?.length)times.push(k.timeMs);
 for(const k of w.pointerStateChanges||[])times.push(k.timeMs);
 return [...new Set(times.filter(t=>int(t)&&t<=end))].sort((a,b)=>a-b);
}
export function decode(raw,cue,config){
 if(!rec(raw)||raw.version!==1||raw.status!=="measured"||raw.lesson!==config.id||
    raw.transcriptSha256!==config.transcript||raw.cueMapSha256!==config.cue||
    !sha.test(raw.audioSha256)||typeof raw.audio!=="string"||!name.test(raw.audio)||
    !int(raw.durationMs)||raw.durationMs<8000||raw.durationMs>600000||
    !rec(cue)||cue.id!==config.id||!rec(cue.watch)||!Array.isArray(cue.spokenCues)||
    !Array.isArray(raw.anchors)||raw.anchors.length<2||raw.anchors.length>600||
    !Array.isArray(raw.captions)||raw.captions.length!==cue.spokenCues.length)return null;
 const max=cue.watch.sliderEndAtExtractionMs;
 if(!int(max)||Math.abs(max-config.duration)>20)return null;
 const required=requiredPoints(cue), editorial=new Set();
 let lastAudio=-1,lastEditorial=-1;
 for(const a of raw.anchors){
  if(!rec(a)||!int(a.audioMs)||!int(a.editorialMs)||a.audioMs<=lastAudio||
     a.editorialMs<=lastEditorial||a.audioMs>raw.durationMs||a.editorialMs>max)return null;
  lastAudio=a.audioMs;lastEditorial=a.editorialMs;editorial.add(a.editorialMs);
 }
 const first=raw.anchors[0],final=raw.anchors.at(-1);
 if(first.audioMs!==0||first.editorialMs!==0||final.audioMs!==raw.durationMs||
    final.editorialMs!==max||!required.every(t=>editorial.has(t)))return null;
 let lastEnd=0;
 const captions=[];
 for(let i=0;i<raw.captions.length;i++){
  const c=raw.captions[i],s=cue.spokenCues[i];
  if(!rec(c)||!rec(s)||c.id!==s.id||!int(c.startMs)||!int(c.endMs)||
     c.startMs<lastEnd||c.endMs-c.startMs<300||c.endMs>raw.durationMs||
     typeof s.text!=="string"||!s.text.trim()||s.text.length>600)return null;
  lastEnd=c.endMs;captions.push({...c,text:s.text.trim()});
 }
 return {audio:raw.audio,durationMs:raw.durationMs,anchors:raw.anchors,captions};
}
