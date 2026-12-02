/* True stroke paths for finite and alternating partial sums. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='half-to-wall'&&type!=='alternating-limit')return null;
  image.setAttribute('viewBox','0 0 220 108');
  const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
  const cues=[], cue=(at,len,paths)=>cues.push([at,len,trace(paths)]);
  if(type==='half-to-wall'){
    cue(.5,4,[add('M16 73H204M192 30V81M197 27V81M202 24V81','exp-orbit-loop')]);
    let x=25;
    for(let i=1;i<=5;i++){
      const len=167/2**i, y=63-i*2.7;
      cue(4+(i-1)*2.1,1.8,[add('M'+x+' '+y+'h'+len+'m-4 -3l4 3-4 3'),add('M'+(x+len)+' '+(y+6)+'V73','exp-orbit-loop')]);
      x+=len;
    }
  } else {
    const n0=3,ratio=-.6,limit=n0/(1-ratio),x=v=>24+171*v/3.12, y=73;
    const goal=x(limit);
    cue(3,4,[add('M20 73H198m-4-3l4 3-4 3'),add('M'+goal+' 20V80','exp-orbit-loop')]);
    let prev=0;
    for(let i=1;i<=8;i++){
      const s=n0*(1-ratio**i)/(1-ratio), left=x(prev),right=x(s);
      const bend=(left+right)/2, rise=i%2?34:99;
      cue(7+(i-1)*2.75,2.4,[add('M'+left+' '+y+'Q'+bend+' '+rise+' '+right+' '+y),add('M'+right+' 69v8','exp-orbit-loop')]);
      prev=s;
    }
  }
  return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerSeriesArt=Object.freeze({draw});
})();
