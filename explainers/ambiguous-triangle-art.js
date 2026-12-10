/* The ray-circle intersections, not a second inverse-sine button, locate the vertices. */
(() => {
 'use strict';
 const types=['ssa-two-moving','ssa-unit-semicircle','ssa-two-valid','ssa-one-blank','ssa-one-rejected','ssa-one-rejected-quick'];
 const blue='#356c84',amber='#a55c19',silent='#776e69';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const fx=p=>p.map(x=>x.toFixed(2)).join(' ');
  const d=(...points)=>'M'+points.map(fx).join('L');
  const ink=(path,color,attrs={})=>{
   const p=svg('path',{d:path,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const line=(p,q,color,attrs)=>ink(d(p,q),color,attrs);
  const dir=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
  const on=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
  const arc=(p,c,q,r,color,attrs={})=>{
   const a=dir(p,c),b=dir(q,c),tau=2*Math.PI;
   const delta=((b-a+3*Math.PI)%tau)-Math.PI;
   return ink('M'+fx(on(c,r,a))+`A${r} ${r} 0 0 ${delta>0?1:0} `+fx(on(c,r,b)),color,
     {'data-ssa-angle':String(Math.abs(delta)*180/Math.PI),...attrs});
  };
  function dashed(p,q,color,attrs){
   return ink(Array.from({length:10},(_,i)=>{
    const at=v=>p.map((x,j)=>x+(q[j]-x)*v/10);
    return d(at(i),at(i+.56));
   }).join(''),color,attrs);
  }
  const point=([x,y],color,attrs)=>ink(`M${x+2.6} ${y}a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0`,color,attrs);
  const label=(at,len,text,[x,y],color)=>{
   const host=svg('g',{});image.append(host);
   const writers=[];
   [...text].forEach((ch,i)=>{
    const target=svg('g',{});host.append(target);
    const writer=window.ExplainerPenStrokes?.mount(target,ch);
    if(!writer)return;
    const letter=target.firstChild;letter.removeAttribute('class');
    letter.setAttribute('x',String(x+6*i));letter.setAttribute('y',String(y));
    letter.setAttribute('width','6');letter.setAttribute('height','11');letter.style.width='6px';letter.style.height='11px';
    for(const p of letter.querySelectorAll('path')){p.style.fill='none';p.style.stroke=color;p.style.strokeWidth='1.8';p.style.strokeLinecap='round';}
    writers.push(writer);
   });
   queue.push([at,len,{draw:f=>writers.forEach((w,i)=>w.draw(clamp(f*writers.length-i)))}]);
  };
  if(type==='ssa-unit-semicircle'){
   const M=[110,91],r=63,alpha=52*Math.PI/180;
   const P=on(M,r,-alpha),Q=on(M,r,alpha-Math.PI);
   cue(0,5,[line([28,91],[192,91]),ink(`M47 91A${r} ${r} 0 0 1 173 91`,blue)]);
   cue(5,7,[line(M,P,blue),line(M,Q,amber),arc([179,91],M,P,19,blue),arc([179,91],M,Q,26,amber)]);
   cue(12,10,[dashed(P,Q,blue,{'data-sine-height':'equal'}),dashed(P,[P[0],91],blue),
    dashed(Q,[Q[0],91],amber),point(P,blue),point(Q,amber)]);
  }else{
   const two=['ssa-two-moving','ssa-two-valid'].includes(type), blank=type==='ssa-one-blank';
   const length=two?14:9,r=12,s=6.9,phi=52*Math.PI/180,unit=[Math.cos(phi),-Math.sin(phi)];
   const B=two?[31,108]:[56,94],A=[B[0]+s*length,B[1]],rise=Math.sqrt(r*r-(length*Math.sin(phi))**2);
   const first=length*Math.cos(phi)+rise,second=length*Math.cos(phi)-rise;
   const ray=t=>[B[0]+s*t*unit[0],B[1]+s*t*unit[1]],C=ray(first),D=ray(second);
   cue(0,6,[line(B,A,blue,{'data-ssa-base':String(length)}),
    line(B,ray(two?17:16),silent,{'data-ssa-ray':'positive'}),arc(A,B,C,17,blue,{'data-ssa-given':'B'})]);
   label(3,3,'B',[B[0]-8,B[1]+1],blue);label(3,3,'A',[A[0]+4,A[1]+2],blue);
   label(5,3,String(length),[(A[0]+B[0])/2-5,B[1]+3],blue);
   label(6,3,'52',[B[0]+22,B[1]-13],blue);
   if(!blank){
    if(two){
     cue(6,7,[ink(`M${A[0]-s*r} ${A[1]}A${s*r} ${s*r} 0 0 1 ${A[0]+s*r} ${A[1]}`,silent,
      {'data-ssa-radius':'12'})]);
    }else{
     cue(6,7,[arc(C,A,D,s*r,silent,{'data-ssa-radius':'12'})]);
    }
    cue(11,7,[line(A,C,blue,{'data-ssa-alignment':'AC'}),point(C,blue,{'data-ssa-candidate':'valid','data-ray-distance':String(first)})]);
    label(13,4,'12',[(A[0]+C[0])/2+7,(A[1]+C[1])/2-3],blue);
    label(15,4,'C1',[C[0]+3,C[1]-11],blue);
    if(two){
     cue(15,8,[line(A,D,amber,{'data-ssa-alignment':'AC'}),point(D,amber,{'data-ssa-candidate':'valid','data-ray-distance':String(second)})]);
     label(18,4,'C2',[D[0]-15,D[1]-13],amber);
     if(type==='ssa-two-valid')cue(22,12,[arc(B,C,A,16,blue,{'data-ssa-solution':'acute'}),
      arc(B,D,A,12,amber,{'data-ssa-solution':'obtuse'})]);
     else{
      const marker=svg('circle',{r:'2.8',fill:amber,'data-ssa-moving':'vertex'});image.append(marker);
      const a=dir(C,A),b=dir(D,A);
      queue.push([12,10,{draw:f=>{
       const [x,y]=on(A,s*r,a+(b-a)*f);
       marker.setAttribute('cx',String(x));marker.setAttribute('cy',String(y));marker.setAttribute('opacity',f>0&&f<1?'1':'0');
      }}]);
     }
    }else{
     cue(17,9,[arc(B,C,A,19,blue,{'data-ssa-solution':'acute'}),
      dashed(B,ray(second-1.6),silent,{'data-ssa-ray':'backwards'}),dashed(A,D,amber),
      ink(d([D[0]-3,D[1]-3],[D[0]+3,D[1]+3])+d([D[0]-3,D[1]+3],[D[0]+3,D[1]-3]),amber,
       {'data-ssa-candidate':'rejected','data-ray-distance':String(second)})]);
    }
   }
  }
  return t=>{
   const time=type==='ssa-one-rejected-quick'?t*2.1:t;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((time-at)/len)));
  };
 }
 window.ExplainerAmbiguousTriangleArt=Object.freeze({draw});
})();
