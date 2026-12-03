/* Angle marks use their actual rays, and each coloured side is opposite or adjacent as shown. */
(() => {
 'use strict';
 const types=['triangle-rule-choices','triangle-rule-choices-quick','triangle-rule-method','triangle-rule-sine','triangle-rule-cosine-try','triangle-rule-cosine-solve'];
 const blue='#356c84',amber='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const fmt=p=>p.map(x=>x.toFixed(2)).join(' ');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const d=(...pts)=>'M'+pts.map(fmt).join('L');
  const line=(p,q,color,attrs)=>ink(d(p,q),color,attrs);
  const shape=(pts,attrs)=>ink(d(...pts,pts[0]),null,attrs);
  const mid=(p,q,dx=0,dy=0)=>[(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];
  const labels=(at,len,text,p,color)=>{
   const host=svg('g',{});image.append(host);
   const writers=[];
   [...text].forEach((ch,i)=>{
    const g=svg('g',{});host.append(g);
    const writer=window.ExplainerPenStrokes?.mount(g,ch);
    if(!writer)return;
    const child=g.firstChild;child.removeAttribute('class');
    child.setAttribute('x',String(p[0]+6*i));child.setAttribute('y',String(p[1]));
    child.setAttribute('width','6');child.setAttribute('height','11');child.style.width='6px';child.style.height='11px';
    for(const n of child.querySelectorAll('path')){n.style.fill='none';n.style.stroke=color;n.style.strokeWidth='1.8';n.style.strokeLinecap='round';}
    writers.push(writer);
   });
   queue.push([at,len,{draw:f=>writers.forEach((w,i)=>w.draw(clamp(f*writers.length-i)))}]);
  };
  const dir=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
  const on=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
  const arc=(p,c,q,r,color,attrs={})=>{
   const a=dir(p,c),b=dir(q,c),tau=2*Math.PI;
   const delta=((b-a+3*Math.PI)%tau)-Math.PI;
   const path='M'+fmt(on(c,r,a))+`A${r} ${r} 0 0 ${delta>0?1:0} `+fmt(on(c,r,b));
   return ink(path,color,{'data-angle-degrees':String(Math.abs(delta)*180/Math.PI),...attrs});
  };
  const square=(p,c,q,r)=>{
   const a=on(c,r,dir(p,c)),b=on(c,r,dir(q,c));
   return ink(d(a,[a[0]+b[0]-c[0],a[1]+b[1]-c[1]],b),amber,{'data-right-angle':'90'});
  };
  if(['triangle-rule-choices','triangle-rule-choices-quick','triangle-rule-method'].includes(type)){
   const A=[9,94],B=[61,38],C=[61,94],D=[80,94],E=[103,38],F=[140,94],G=[154,94],H=[180,37],I=[216,94];
   cue(0,5,[shape([A,B,C],{'data-rule':'right'}),shape([D,E,F],{'data-rule':'sine'}),shape([G,H,I],{'data-rule':'cosine-area'})]);
   cue(5,5,[square(A,C,B,7),arc(B,A,C,12,blue)]);
   cue(10,6,[arc(D,E,F,12,blue,{'data-choice':'opposite-angle'}),line(D,F,blue,{'data-choice':'opposite-side'})]);
   cue(16,6,[line(G,H,amber,{'data-choice':'included-side'}),line(H,I,amber,{'data-choice':'included-side'}),arc(G,H,I,12,amber,{'data-choice':'included-angle'})]);
   if(type==='triangle-rule-method'){
    labels(8,3,'A',[9,95],blue);
    labels(8,4,'a',mid(B,C,4,-3),amber);labels(10,3,'b',mid(A,C,-2,3),amber);
    labels(12,4,'c',mid(A,B,-6,-5),blue);
   }
  }else if(type==='triangle-rule-sine'){
   const phi=52*Math.PI/180,scale=8,t=9*Math.cos(phi)+Math.sqrt(12**2-(9*Math.sin(phi))**2);
   const B=[48,109],A=[48+9*scale,109],C=[48+scale*t*Math.cos(phi),109-scale*t*Math.sin(phi)];
   cue(1,7,[shape([B,A,C])]);
   labels(4,4,'A',[A[0]+6,A[1]+1],blue);labels(4,4,'B',[B[0]-11,B[1]+1],blue);labels(4,4,'C',[C[0]+5,C[1]-4],amber);
   cue(8,9,[arc(A,B,C,25,blue,{'data-pair':'B'}),line(A,C,blue,{'data-opposite':'B'})]);
   labels(12,4,'52',[B[0]+29,B[1]-17],blue);
   labels(15,4,'12',mid(A,C,8,-4),blue);
   cue(17,11,[arc(B,C,A,25,amber,{'data-pair':'C'}),line(A,B,amber,{'data-opposite':'C'})]);
   labels(23,5,'9',mid(A,B,-1,3),amber);
  }else{
   const s=13.4,x=59/13,y=Math.sqrt(49-x*x),P=[20,98],R=[20+13*s,98],Q=[20+x*s,98-y*s];
   const solve=type==='triangle-rule-cosine-solve';
   let fill;
   if(solve){
    fill=svg('path',{d:d(P,Q,R,P),fill:blue,'data-region':'triangle-area'});image.append(fill);
   }
   cue(0,5,[shape([P,Q,R])]);
   cue(5,7,[line(P,R,amber,{'data-longest-side':'PR'})]);
   labels(4,4,'P',[P[0]-9,P[1]+2],blue);labels(4,4,'Q',[Q[0]-3,Q[1]-14],blue);labels(4,4,'R',[R[0]+5,R[1]+2],blue);
   labels(7,4,'7',mid(P,Q,-8,-3),blue);labels(8,4,'10',mid(Q,R,3,-7),blue);labels(9,4,'13',mid(P,R,-5,4),amber);
   if(solve)cue(13,10,[line(Q,P,blue,{'data-adjacent':'7'}),line(Q,R,blue,{'data-adjacent':'10'}),arc(P,Q,R,23,blue,{'data-vertex':'Q'})]);
   if(fill)queue.push([20,7,{draw:f=>fill.setAttribute('opacity',String(.14*f))}]);
  }
  return t=>{
   const time=type==='triangle-rule-choices-quick'?t*1.6:t;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((time-at)/len)));
  };
 }
 window.ExplainerTriangleRulesArt=Object.freeze({draw});
})();
