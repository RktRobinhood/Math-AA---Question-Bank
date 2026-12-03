/* One moving radius supplies the real coordinate projections and the wave. */
(() => {
 'use strict';
 const types=['unit-circle-wave','unit-circle-signs','unit-circle-signs-quick','unit-circle-quadrant-three',
  'unit-circle-blank','unit-circle-adjustable','unit-circle-reference-angle'];
 const blue='#356c84',amber='#a55c19',quiet='#776e69',tau=2*Math.PI;
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const pstr=p=>p.map(x=>x.toFixed(3)).join(' ');
  const path=(...p)=>'M'+p.map(pstr).join('L');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const on=([x,y],r,t)=>[x+r*Math.cos(t),y-r*Math.sin(t)];
  const line=(p,q,color,attrs)=>ink(path(p,q),color,attrs);
  const circle=([x,y],r,color)=>ink(`M${x+r} ${y}a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1${2*r} 0`,color);
  const arc=(o,r,a,b)=>{
   if(Math.abs(b-a)<1e-8)return path(on(o,r,a),on(o,r,b));
   const d=b-a,s=d>0?0:1,cmd=`A${r} ${r} 0 ${Math.abs(d)>Math.PI?1:0} ${s} `;
   return Math.abs(d)<tau-1e-8?'M'+pstr(on(o,r,a))+cmd+pstr(on(o,r,b)):
    'M'+pstr(on(o,r,a))+`A${r} ${r} 0 0 ${s} `+pstr(on(o,r,a+d/2))+`A${r} ${r} 0 0 ${s} `+pstr(on(o,r,b));
  };
  const dash=(p,q)=>Array.from({length:10},(_,i)=>{
   const at=v=>p.map((x,j)=>x+(q[j]-x)*v/10);
   return path(at(i),at(i+.55));
  }).join('');
  const labels=(at,len,text,[x,y],color)=>{
   const host=svg('g',{});image.append(host);const writes=[];
   [...text].forEach((ch,i)=>{
    if(ch==='√'){
     const w=ink(path([x+6*i,y+6],[x+6*i+1.5,y+6],[x+6*i+3,y+9],[x+6*i+5,y+2],[x+6*i+10,y+2]),color);
     writes.push(trace([w]));return;
    }
    const target=svg('g',{});host.append(target);const w=window.ExplainerPenStrokes?.mount(target,ch);
    if(!w)return;
    const letter=target.firstChild;letter.removeAttribute('class');
    letter.setAttribute('x',String(x+6*i));letter.setAttribute('y',String(y));
    letter.setAttribute('width','6');letter.setAttribute('height','11');letter.style.width='6px';letter.style.height='11px';
    for(const p of letter.querySelectorAll('path')){p.style.fill='none';p.style.stroke=color;p.style.strokeWidth='1.8';p.style.strokeLinecap='round';}
    writes.push(w);
   });
   queue.push([at,len,{draw:f=>writes.forEach((w,i)=>w.draw(clamp(f*writes.length-i)))}]);
  };
  const axes=(o,r)=>[line([o[0]-r-11,o[1]],[o[0]+r+13,o[1]],quiet),
    line([o[0],o[1]+r+9],[o[0],o[1]-r-11],quiet)];
  function rig(O,r,{wave=false,reference=false}={}){
   const radius=ink('',blue,{'data-unit-radius':'1'}),turn=ink('',blue,{'data-angle-turn':'anticlockwise'});
   const px=ink('',blue,{'data-projection':'x'}),py=ink('',amber,{'data-projection':'y'});
   const xLeg=ink('',blue),yLeg=ink('',amber);
   const dot=svg('circle',{r:'2.8',fill:blue,'data-unit-point':''});image.append(dot);
   const sin=wave?ink('',amber,{'data-sine-wave':'true'}):null;
   const lineToWave=wave?ink('',quiet,{'data-wave-connector':'same-height'}):null;
   const waveDot=wave?svg('circle',{r:'2.1',fill:amber,'data-wave-dot':''}):null;
   if(waveDot)image.append(waveDot);
   const ref=reference?ink('',amber,{'data-reference-angle':'true'}):null;
   return (theta,progress=1)=>{
    const P=on(O,r,theta),x=[P[0],O[1]],y=[O[0],P[1]],cos=Math.cos(theta),sine=Math.sin(theta);
    radius.setAttribute('d',path(O,P));radius.setAttribute('opacity',String(progress));
    turn.setAttribute('d',arc(O,15,0,theta));turn.setAttribute('data-radians',String(theta));
    turn.setAttribute('opacity',String(progress));
    for(const [p,leg,q,value] of [[px,xLeg,x,cos],[py,yLeg,y,sine]]){
     const sign=Math.abs(value)<1e-9?'zero':value>0?'positive':'negative',color=sign==='negative'?amber:blue;
     p.setAttribute('d',dash(P,q));leg.setAttribute('d',path(O,q));p.setAttribute('data-sign',sign);
     p.style.stroke=color;leg.style.stroke=color;
     p.setAttribute('opacity',String(progress));leg.setAttribute('opacity',String(progress));
    }
    dot.setAttribute('cx',String(P[0]));dot.setAttribute('cy',String(P[1]));dot.setAttribute('opacity',String(progress));
    if(ref){
     ref.setAttribute('d',arc(O,29,theta,Math.PI));ref.setAttribute('data-radians',String(Math.PI-theta));
     ref.setAttribute('opacity',String(progress*clamp((theta-Math.PI/2)/(Math.PI/3))));
    }
    if(sin){
     const wavePoint=a=>[116+96*a/tau,O[1]-r*Math.sin(a)];
     const t=wavePoint(theta);
     sin.setAttribute('d',path(...Array.from({length:73},(_,i)=>wavePoint(theta*i/72))));
     lineToWave.setAttribute('d',dash(P,t));lineToWave.setAttribute('opacity',String(.6*progress));
     waveDot.setAttribute('cx',String(t[0]));waveDot.setAttribute('cy',String(t[1]));
     waveDot.setAttribute('opacity',String(progress));
    }
   };
  }
  function special(at){
   const a=[132,57],b=[132+27*Math.sqrt(3),57],c=[b[0],30];
   const d=[139,110],e=[170,110],f=[170,79];
   const right=(q)=>ink(path([q[0]-5,q[1]],[q[0]-5,q[1]-5],[q[0],q[1]-5]),amber);
   cue(at,8,[ink(path(a,b,c,a),blue),right(b),ink(path(d,e,f,d),blue),right(e)]);
   labels(at+4,4,'1',[b[0]+3,40],blue);labels(at+5,4,'2',[153,34],blue);labels(at+6,4,'√3',[149,59],blue);
   labels(at+5,4,'1',[d[0]+14,d[1]+2],blue);
   labels(at+6,4,'1',[e[0]+4,e[1]-14],blue);labels(at+7,4,'√2',[d[0]+5,d[1]-26],blue);
  }
  if(type==='unit-circle-wave'){
   const O=[53,63],r=38;
   cue(0,5,[...axes(O,r),circle(O,r,quiet),line([111,63],[214,63],quiet),line([116,104],[116,19],quiet)]);
   const drawRig=rig(O,r,{wave:true});
   queue.push([4,17,{draw:f=>drawRig(tau*f,clamp(f*9))}]);
  }else if(type==='unit-circle-signs'||type==='unit-circle-signs-quick'){
   const O=[62,62],r=40;
   cue(0,5,[...axes(O,r),circle(O,r,quiet)]);
   const drawRig=rig(O,r);
   queue.push([7,24,{draw:f=>drawRig(Math.PI*(.25+1.50*f),clamp(f*12))}]);
   labels(9,4,'+,+',[78,29],blue);labels(14,4,'-,+',[26,30],blue);
   labels(20,4,'-,-',[26,86],amber);labels(24,4,'+,-',[79,87],amber);
   special(25);
  }else{
   const O=[108,63],r=43;
   cue(type==='unit-circle-adjustable'?-6:0,6,[...axes(O,r),circle(O,r,quiet)]);
   if(type==='unit-circle-blank')return t=>queue.forEach(([at,len,p])=>p.draw(reduced()?1:clamp((t-at)/len)));
   const adjustable=type==='unit-circle-adjustable',ref=type==='unit-circle-reference-angle';
   const drawRig=rig(O,r,{reference:ref});
   const want=ref?5*Math.PI/6:Math.atan2(-.6,-.8)+tau;
   let selected=0;
   if(adjustable)image.addEventListener('explainer-angle',event=>{
    selected=event.detail;drawRig(selected,1);
   });
   queue.push([6,16,{draw:f=>drawRig(adjustable?selected:want*f,adjustable?1:clamp(f*12))}]);
  }
  return t=>{
   const time=type==='unit-circle-signs-quick'?t*3.4:t;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((time-at)/len)));
  };
 }
 window.ExplainerUnitCircleArt=Object.freeze({draw});
})();
