/* The bent strip and each shaded region use exact circular geometry. */
(() => {
 'use strict';
 const types=['arc-unit-wrap','arc-sector-to-segment','arc-worked-segment','arc-perimeter-pieces','arc-two-possible-sectors','arc-three-regions','arc-degree-pizza','arc-degree-method','arc-degree-worked','arc-degree-try','arc-degree-reveal','arc-degree-recap'];
 const blue='#356c84',amber='#a55c19',quiet='#776e69';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const fmt=p=>p.map(x=>x.toFixed(3)).join(' ');
  const path=(...pts)=>'M'+pts.map(fmt).join('L');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const on=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]-r*Math.sin(a)];
  const line=(p,q,color,attrs)=>ink(path(p,q),color,attrs);
  const arc=(r,theta,end)=>`A${r} ${r} 0 ${theta>Math.PI?1:0} 0 `+fmt(end);
  const circle=([x,y],r,color)=>ink(`M${x+r} ${y}a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0`,color);
  function region(d,color,attrs){
   const p=svg('path',{d,fill:color,opacity:'0',...attrs});image.prepend(p);return p;
  }
  const fade=(at,len,node,from,to)=>queue.push([at,len,{draw:f=>{
   if(f>0||from===0)node.setAttribute('opacity',String(from+(to-from)*f));
  }}]);
  function polar(c,r,a,theta){
   const p=on(c,r,a),q=on(c,r,a+theta),xz=arc(r,theta,q);
   return {p,q,curve:'M'+fmt(p)+xz,sector:path(c,p)+xz+'Z',triangle:path(c,p,q,c),
    segment:'M'+fmt(p)+xz+'Z'};
  }
  const labels=(at,len,text,[x,y],color)=>{
   const host=svg('g',{});image.append(host);const writes=[];
   [...text].forEach((ch,i)=>{
    if(ch===' ')return;
    const s=svg('g',{});host.append(s);const w=window.ExplainerPenStrokes?.mount(s,ch);
    if(!w)return;
    const child=s.firstChild;child.removeAttribute('class');
    child.setAttribute('x',String(x+6*i));child.setAttribute('y',String(y));
    child.setAttribute('width','6');child.setAttribute('height','11');child.style.width='6px';child.style.height='11px';
    for(const p of child.querySelectorAll('path')){p.style.fill='none';p.style.stroke=color;p.style.strokeWidth='1.8';p.style.strokeLinecap='round';}
    writes.push(w);
   });
   queue.push([at,len,{draw:f=>writes.forEach((w,i)=>w.draw(clamp(f*writes.length-i)))}]);
  };
  if(type.startsWith('arc-degree-')){
   const intro=type==='arc-degree-pizza', method=type==='arc-degree-method', worked=type==='arc-degree-worked';
   const exercise=type==='arc-degree-try', reveal=type==='arc-degree-reveal', recap=type==='arc-degree-recap';
   const O=[104,64],r=49,a=-.51,degrees=exercise||reveal?120:72,theta=degrees*Math.PI/180;
   const s=polar(O,r,a,theta), small=polar(O,14,a,theta);
   const full=circle(O,r,quiet);
   cue(0,5,[full]);
   const wedge=region(s.sector,blue,{'data-degree-region':'sector'});
   cue(5,6,[line(O,s.p,blue,{'data-degree-boundary':'radiusA'}),line(O,s.q,blue,{'data-degree-boundary':'radiusB'})]);
   cue(10,4,[ink(small.curve,blue,{'data-degree-angle':exercise?'unknown':String(degrees)})]);
   cue(worked?11:exercise?10:recap?9:13,4,[ink(s.curve,amber,{'data-degree-boundary':'arc'})]);
   fade(worked?22:exercise?11:recap?10:14,3,wedge,0,.24);
   if(method)cue(21,5,[line(s.p,s.q,'#73539a',{'data-degree-boundary':'chord'})]);
   const annotate=(at,val,x,y,c)=>{
    const n=svg('text',{x,y,opacity:0});n.textContent=val;n.style.fill=c;n.style.paintOrder='stroke';n.style.stroke='#f7f1e6';n.style.strokeWidth='3px';image.append(n);fade(at,1,n,0,1);
   };
   annotate(exercise?10:14,exercise?'θ':degrees+'°',O[0]+34,O[1]-5,blue);
   if(worked)annotate(8,'10 cm',116,89,blue);
   if(exercise||reveal)annotate(8,'6 cm',113,91,blue);
   if(intro)annotate(22,'arc',171,71,amber);
   if(recap)annotate(12,'arc',171,71,amber);
   if(method)annotate(26,'chord',160,31,'#73539a');
  }else if(type==='arc-unit-wrap'){
   const O=[107,74],r=45,P=on(O,r,0),Q=on(O,r,1);
   cue(0,6,[circle(O,r,quiet)]);
   cue(4,6,[line(O,P,blue,{'data-unit-radius':String(r)})]);
   labels(6,4,'r',[(O[0]+P[0])/2,76],blue);
   const strip=ink('',amber,{'data-wrap':'radius-length',opacity:'0'});
   strip.style.strokeWidth='3.7';strip.style.strokeLinecap='round';
   queue.push([6,14,{draw:f=>{
    const bent=clamp((f-.10)/.9),end=on(O,r,bent),remaining=r*(1-bent);
    const tip=[end[0]-remaining*Math.sin(bent),end[1]-remaining*Math.cos(bent)];
    strip.setAttribute('d',bent>0?'M'+fmt(P)+arc(r,bent,end)+'L'+fmt(tip):path(P,tip));
    strip.setAttribute('opacity',String(clamp(f*9)));
    strip.setAttribute('data-bent-radians',String(bent));
   }}]);
   cue(18,6,[line(O,Q,blue),ink(polar(O,16,0,1).curve,blue,{'data-unit-angle-rad':'1'})]);
   labels(20,4,'1 rad',[O[0]+10,O[1]-15],blue);
  }else if(type==='arc-sector-to-segment'||type==='arc-worked-segment'){
   const O=[109,68],r=46,worked=type==='arc-worked-segment',theta=worked?2*Math.PI/3:1.75;
   const s=polar(O,r,.19,theta),a=worked?8:7;
   const sector=region(s.sector,blue,{'data-region':'sector','data-radians':String(theta)});
   const triangle=region(s.triangle,amber,{'data-region':'triangle'});
   const segment=region(s.segment,blue,{'data-region':'segment','data-radians':String(theta)});
   cue(0,6,[circle(O,r,quiet)]);
   cue(5,9,[line(O,s.p,blue),line(O,s.q,blue),ink(s.curve,blue)]);
   fade(a,6,sector,0,.24);
   cue(worked?18:13,7,[line(s.p,s.q,amber,{'data-boundary':'chord'})]);
   fade(worked?20:14,8,triangle,0,.40);
   fade(worked?32:23,6,sector,.24,0);
   fade(worked?32:23,6,triangle,.40,0);
   fade(worked?32:23,6,segment,0,.41);
  }else if(type==='arc-perimeter-pieces'){
   const O=[102,89],r=66,s=polar(O,r,.30,1.58);
   cue(0,7,[line(s.p,O,blue,{'data-boundary':'radius'}),line(O,s.q,blue,{'data-boundary':'radius'})]);
   cue(7,7,[ink(s.curve,amber,{'data-boundary':'arc'})]);
   labels(4,4,'r',[O[0]+22,O[1]-2],blue);
   labels(8,4,'r',[O[0]-21,O[1]-22],blue);
  }else if(type==='arc-two-possible-sectors'){
   for(const [O,r,theta,thetaStart,at] of [[[55,67],4,5,-.88,5],[[151,83],10,.8,.36,18]]){
    const factor=5.1,s=polar(O,r*factor,thetaStart,theta);
    const fill=region(s.sector,blue,{'data-sector-radius':String(r),'data-radians':String(theta),
     'data-perimeter':String(2*r+r*theta),'data-area':String(r*r*theta/2)});
    cue(at,9,[line(O,s.p,blue),line(O,s.q,blue),ink(s.curve,amber,{'data-sector-arc':String(r*theta)})]);
    fade(at+5,7,fill,0,.24);
    labels(at+8,5,String(r),[O[0]-4,O[1]+25],blue);
   }
  }else{
   const O=[32,69],S=[106,69],T=[179,69],r=25,theta=1.8,start=.2;
   const s=polar(S,r,start,theta),t=polar(T,r,start,theta);
   const p=O;
   const disk=region('M'+fmt([p[0]+r,p[1]])+`a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0Z`,blue,{'data-region':'circle'});
   const wedge=region(s.sector,blue,{'data-region':'sector'}),segment=region(t.segment,blue,{'data-region':'segment'});
   cue(0,6,[circle(O,r,blue),line(S,s.p,blue),ink(s.curve,blue),line(s.q,S,blue),
    ink(t.curve,blue),line(t.q,t.p,blue)]);
   fade(6,6,disk,0,.25);fade(6,6,wedge,0,.25);fade(6,6,segment,0,.25);
  }
  return t=>{
   // Reset multi-phase region layers before seeking, then apply their authored fades.
   if(type==='arc-sector-to-segment'||type==='arc-worked-segment'){
    image.querySelectorAll('[data-region]').forEach(p=>p.setAttribute('opacity','0'));
   }
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((t-at)/len)));
  };
 }
 window.ExplainerCircularMeasureArt=Object.freeze({draw});
})();
