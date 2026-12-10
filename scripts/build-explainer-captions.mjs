import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const root=new URL('../',import.meta.url),e={};e.window=e;
const html=readFileSync(new URL('explainers/index.html',root),'utf8');
const scripts=Array.from(html.matchAll(/src="(lessons\/[a-z][0-9]+\.js)(?:\?[^"]*)?"/g),m=>'explainers/'+m[1]);
for(const f of ['explainers/catalogue.js',...scripts])runInNewContext(readFileSync(new URL(f,root),'utf8'),e);
const ts=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(n=>String(n).padStart(2,'0')).join(':')+'.'+String(Math.round((s%1)*1000)%1000).padStart(3,'0');
for(const [id,l] of Object.entries(e.QB_EXPLAINERS.lessons)){
 let rows=['WEBVTT',''];
 for(const b of l.beats){
  const words=b.spoken.match(/(?:\S+\s*){1,12}/g)??[];
  words.forEach((v,i)=>{const dur=b.voiceEnd-b.at;rows.push(b.id+'-'+(i+1),ts(b.at+i*dur/words.length)+' --> '+ts(b.at+(i+1)*dur/words.length),v.trim(),'');});
 }
 const f=new URL('explainers/lessons/'+id.toLowerCase()+'.vtt',root),s=rows.join('\n');
 if(process.argv.includes('--check')&&readFileSync(f,'utf8')!==s)throw Error(id+' captions stale');
 if(!process.argv.includes('--check'))writeFileSync(f,s);
}
