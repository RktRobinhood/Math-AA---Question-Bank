/* True clockwise bearings and an extracted vertical triangle drawn from the actual lengths. */
(() => {
 'use strict';
 const types=['bearing-and-pole-hook','bearing-and-elevation-method','bearing-ship-worked','bearing-field-try','bearing-field-reveal','bearing-field-reveal-quick'];
 const blue='#356c84',amber='#a55c19',quiet='#776e69',rad=Math.PI/180;
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const fmt=p=>p.map(x=>x.toFixed(2)).join(' ');
  const path=(...pts)=>'M'+pts.map(fmt).join('L');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const line=(p,q,color,attrs)=>ink(path(p,q),color,attrs);
  const on=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
  const direction=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
  function sweep(c,r,a,delta,color,attrs={}){
   const d='M'+fmt(on(c,r,a))+`A${r} ${r} 0 ${Math.abs(delta)>Math.PI?1:0} ${delta>0?1:0} `+fmt(on(c,r,a+delta));
   return ink(d,color,attrs);
  }
  const measure=(p,c,q,r,color,attrs={})=>{
   const a=direction(p,c),b=direction(q,c),tau=2*Math.PI,delta=((b-a+3*Math.PI)%tau)-Math.PI;
   return sweep(c,r,a,delta,color,{'data-angle-degrees':String(Math.abs(delta)/rad),...attrs});
  };
  const point=([x,y],color)=>ink(`M${x+2.3} ${y}a2.3 2.3 0 1 1-4.6 0a2.3 2.3 0 1 1 4.6 0`,color);
  const arrow=(p,q,color,attrs)=>{
   const a=direction(p,q),left=on(q,5,a+.47),right=on(q,5,a-.47);
   return [
    ink(path(p,q),color,{'data-pen-part':'shaft',...attrs}),
    ink(path(left,q,right),color,{'data-pen-part':'tip'}),
   ];
  };
  const dashed=(p,q,color,attrs)=>ink(Array.from({length:12},(_,i)=>{
   const at=v=>p.map((x,j)=>x+(q[j]-x)*v/12);
   return path(at(i),at(i+.54));
  }).join(''),color,attrs);
  const labels=(at,len,text,[x,y],color)=>{
   const host=svg('g',{});image.append(host);const writes=[];
   [...text].forEach((ch,i)=>{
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
  function north(at,p,height,name){
   const tip=[p[0],p[1]-height];
   cue(at,5,[...arrow(p,tip,quiet,{'data-north-at':name})]);
   labels(at+3,3,'N',[tip[0]+3,tip[1]-4],quiet);
  }
  const heading=(p,bearing,distance)=>on(p,distance,(bearing-90)*rad);
  const bearing=(p,n,r)=>sweep(p,r,-Math.PI/2,n*rad,blue,{'data-bearing':String(n).padStart(3,'0')});
  const square=(p,c,q,r)=>{const a=on(c,r,direction(p,c)),b=on(c,r,direction(q,c));
   return ink(path(a,[a[0]+b[0]-c[0],a[1]+b[1]-c[1]],b),blue,{'data-perpendicular':'90'});
  };
  function field(A,k,at,reveal,worked){
   const B=[A[0]-66*k,A[1]+8.4*k],C=[B[0]-19.2*k,B[1]-19.2*k],D=[A[0]-19.2*k,A[1]-19.2*k],T=[A[0],A[1]-52.5*k];
   cue(at,5,[ink(path(A,B,C,D,A),quiet,{'data-field':'horizontal'})]);
   cue(at+4,7,[line(A,T,blue,{'data-pole':'15'}),dashed(C,A,amber,{'data-ground':'AC'})]);
   labels(at+4,3,'A',[A[0]+4,A[1]+1],blue);labels(at+4,3,'C',[C[0]-8,C[1]-8],blue);
   labels(at+5,3,'T',[T[0]+4,T[1]-8],blue);
   if(worked){
    labels(at+6,3,'B',[B[0]-6,B[1]+2],quiet);
    labels(at+6,3,'D',[D[0]+4,D[1]-8],quiet);
   }
   cue(at+11,7,[line(C,T,blue,{'data-sightline':'CT'})]);
   if(reveal){
    const shade=svg('path',{d:path(A,T,C,A),fill:blue,'data-field-plane':'vertical','opacity':'0'});
    image.insertBefore(shade,image.firstChild);
    queue.push([at+12,7,{draw:f=>shade.setAttribute('opacity',String(.12*f))}]);
   }
   return {A,C,T};
  }
  if(type==='bearing-and-pole-hook'){
   const P=[37,83],Q=heading(P,65,58);
   cue(0,5,[line([16,83],[71,83],quiet),line([37,83],[37,103],quiet)]);
   north(1,P,51,'P');
   cue(5,9,[...arrow(P,Q,blue,{'data-course-line':'ship'}),bearing(P,65,18)]);
   const vessel=ink('M78 56l10-6 7 3-10 7z',amber,{'data-ship':'true'});
   cue(12,5,[vessel]);
   field([192,91],.78,5,false,false);
  }else if(type==='bearing-and-elevation-method'){
   const P=[20,91],Q=heading(P,65,71);
   north(0,P,49,'P');north(7,Q,37,'Q');
   cue(5,5,[...arrow(P,Q,quiet),bearing(P,65,18)]);
   cue(12,7,[bearing(Q,245,21)]);
   labels(9,4,'065',[31,66],blue);labels(14,4,'245',[60,91],blue);
   const eye=[121,92],top=[201,45],base=[201,92],left=[121,45];
   cue(12,6,[line(eye,base,quiet,{'data-horizontal':'lower'}),dashed(left,top,quiet,{'data-horizontal':'upper'})]);
   cue(18,6,[line(eye,top,blue),measure(base,eye,top,20,amber,{'data-reference':'elevation'}),
     measure(left,top,eye,20,amber,{'data-reference':'depression'})]);
  }else if(type==='bearing-ship-worked'){
   const P=[34,70],Q=heading(P,65,18*4),R=heading(Q,140,24*4);
   north(0,P,41,'P');cue(5,7,[...arrow(P,Q,blue,{'data-leg':'18'}),bearing(P,65,17)]);
   north(10,Q,27,'Q');cue(13,7,[...arrow(Q,R,blue,{'data-leg':'24'}),bearing(Q,140,18)]);
   cue(20,7,[bearing(Q,245,24)]);
   cue(26,9,[measure(P,Q,R,36,amber,{'data-interior-at':'Q'}),dashed(P,R,amber,{'data-distance':'PR'})]);
   labels(3,3,'P',[P[0]-7,P[1]+3],blue);labels(11,3,'Q',[Q[0]-10,Q[1]-14],blue);
   labels(17,3,'R',[R[0]+4,R[1]-3],blue);
   labels(7,4,'065',[P[0]+8,P[1]-34],blue);
   labels(16,4,'140',[Q[0]+24,Q[1]-6],blue);
   labels(23,4,'245',[Q[0]-42,Q[1]+9],blue);
   labels(29,4,'105',[Q[0]-11,Q[1]+40],amber);
  }else if(type==='bearing-field-try'){
   field([156,97],1.29,0,false,true);
  }else{
   field([98,92],.86,0,true,true);
   const s=2.55,A=[206,98],T=[206,98-15*s],C=[206-Math.sqrt(544)*s,98];
   cue(13,5,[...arrow([111,76],[135,76],quiet,{'data-extract':'vertical'})]);
   cue(18,6,[line(C,A,amber,{'data-flat-adjacent':String(Math.sqrt(544))}),
    line(A,T,blue,{'data-flat-opposite':'15'}),line(T,C,blue),square(C,A,T,5)]);
   cue(24,5,[measure(A,C,T,16,amber,{'data-flat-angle':'elevation'})]);
   labels(24,5,'15',[207,75],blue);
   labels(24,5,'AC',[(C[0]+A[0])/2-5,100],amber);
  }
  return t=>{
   const time=type==='bearing-field-reveal-quick'?t*2.35:t;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((time-at)/len)));
  };
 }
 window.ExplainerBearingsArt=Object.freeze({draw});
})();
