/* Orthographic 3D geometry with the same pen strokes as the worked board. */
(() => {
 'use strict';
 const types=['space-box-net','space-labelled-cone','space-worked-cone','space-diameter-try','space-diameter-reveal','space-labelled-cone-quick'];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const blue='#356c84',amber='#a55c19';
  const fmt=p=>p.map(x=>x.toFixed(2)).join(' ');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const poly=(pts,color,attrs)=>ink('M'+pts.map(fmt).join('L'),color,attrs);
  const circle=(x,y,r,color,attrs)=>ink(`M${x+r} ${y}a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1${2*r} 0`,color,attrs);
  const dashed=(p,q,color)=>ink(Array.from({length:11},(_,i)=>{
   const at=v=>p.map((x,j)=>x+(q[j]-x)*v/11);
   return 'M'+fmt(at(i))+'L'+fmt(at(i+.55));
  }).join(''),color);
  const letters=(at,len,text,x,y,color)=>{
   const host=svg('g',{});image.append(host);
   const writers=[];
   [...text].forEach((ch,i)=>{
    const s=svg('g',{});host.append(s);
    const writer=window.ExplainerPenStrokes?.mount(s,ch);
    if(!writer)return;
    const child=s.firstChild;
    child.removeAttribute('class');
    child.setAttribute('x',String(x+6*i));child.setAttribute('y',String(y));
    child.setAttribute('width','6');child.setAttribute('height','10');
    child.style.width='6px';child.style.height='10px';
    for(const p of child.querySelectorAll('path')){p.style.fill='none';p.style.stroke=color;p.style.strokeWidth='1.8';p.style.strokeLinecap='round';}
    writers.push(writer);
   });
   queue.push([at,len,{draw:f=>writers.forEach((w,i)=>w.draw(clamp(f*writers.length-i)))}]);
  };
  function cone(cx,cy,r,h,value,at,scale=1){
   const top=[cx,cy-h],base=[cx,cy],left=[cx-r,cy],right=[cx+r,cy],a=4*scale;
   cue(at,6,[poly([left,top,right]),ink(`M${cx-r} ${cy}a${r} ${r*.24} 0 1 0 ${2*r} 0a${r} ${r*.24} 0 1 0 ${-2*r} 0`)]);
   cue(at+6,5,[dashed(top,base,blue),poly([[cx,cy-a],[cx+a,cy-a],[cx+a,cy]],blue),poly([base,right],amber),poly([top,right],amber)]);
   if(value){
    letters(at+11,3,'12',cx-11,cy-h*.54,blue);
    letters(at+13,3,'5',cx+r*.52,cy+3,amber);
    letters(at+15,3,'13',cx+r*.6+3,cy-h*.54,amber);
   }else{
    letters(at+11,3,'h',cx-8,cy-h*.55,blue);
    letters(at+13,3,'r',cx+r*.53,cy+3,amber);
    letters(at+15,3,'l',cx+r*.58+3,cy-h*.57,amber);
   }
  }
  const sectorDisk=(cx,cy,r,at)=>{
   const theta=(10*Math.PI/13)/2;
   const p=[cx+r*Math.cos(theta),cy-r*Math.sin(theta)],q=[cx+r*Math.cos(theta),cy+r*Math.sin(theta)];
   const sector=ink('M'+fmt([cx,cy])+'L'+fmt(p)+`A${r} ${r} 0 0 1 `+fmt(q)+'Z',amber,{'data-net-angle':String(2*theta)});
   const disk=circle(cx+1.6*r,cy+1.15*r,r*5/13,blue,{'data-net-radius-ratio':'5/13'});
   cue(at,7,[sector,disk]);
  };
  if(type==='space-box-net'){
   const xyz=(x,y,z)=>[10+49*x+23*y,89-12*x-13*y-42*z];
   const edge=(x,y)=>poly([xyz(...x),xyz(...y)]);
   const a=[0,0,0],b=[1,0,0],c=[1,1,0],d=[0,1,0],A=[0,0,1],B=[1,0,1],C=[1,1,1],D=[0,1,1];
   cue(0,7,[edge(a,b),edge(b,c),edge(c,d),edge(d,a),edge(A,B),edge(B,C),edge(C,D),edge(D,A),edge(a,A),edge(b,B),edge(c,C),edge(d,D)]);
   cue(7,5,[poly([xyz(...a),xyz(...c)],amber,{'data-box-diagonal':'floor'})]);
   cue(12,5,[poly([xyz(...a),xyz(...C)],blue,{'data-box-diagonal':'space'})]);
   cone(115,89,13,39,false,7,.6);
   cue(15,4,[ink('M135 63H155',blue,{'data-pen-part':'shaft'}),ink('M150 59L155 63L150 67',blue,{'data-pen-part':'tip'})]);
   sectorDisk(158,47,24,19);
  }else if(type==='space-labelled-cone'||type==='space-labelled-cone-quick'){
   cone(102,96,31,74,false,0,1.3);
  }else if(type==='space-worked-cone'){
   cone(60,97,28,67.2,true,0,1.15);
   cue(23,4,[ink('M103 65H123',blue,{'data-pen-part':'shaft'}),ink('M118 61L123 65L118 69',blue,{'data-pen-part':'tip'})]);
   sectorDisk(134,58,32,28);
  }else{
   const reveal=type==='space-diameter-reveal';
   // The camera is orthographic and PQ lies in the image plane, so the two endpoints
   // appear exactly on the same circle; the 3D midpoint projects to its drawn centre.
   const u=[2/3,-2/3,1/3],v=[Math.SQRT1_2,Math.SQRT1_2,0],theta=-.31;
   const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
   const proj=w=>{
    const x=dot(w,u),y=dot(w,v);
    return [101+8*(x*Math.cos(theta)-y*Math.sin(theta)),64-8*(x*Math.sin(theta)+y*Math.cos(theta))];
   };
   const O=proj([0,0,0]),axes=[[7,0,0],[0,6,0],[0,0,7]].map(proj);
   cue(0,5,axes.map(t=>poly([O,t])));
   axes.forEach(([x,y],i)=>letters(4+i,3,'xyz'[i],x+1,y-6,blue));
   const P=proj([2,-1,4]),Q=proj([-4,5,1]),M=proj([-1,2,2.5]);
   const endpoint=(p,c)=>circle(...p,2.3,c);
   cue(7,6,[endpoint(P,blue),endpoint(Q,blue)]);
   letters(9,3,'P',P[0]+4,P[1]-11,blue);
   letters(10,3,'Q',Q[0]-11,Q[1]-9,blue);
   if(reveal){
    cue(13,7,[circle(...M,36,blue,{'data-sphere-radius':'4.5'})]);
    cue(19,8,[poly([P,M],amber,{'data-radius':'PM'}),poly([M,Q],amber,{'data-radius':'MQ'}),endpoint(M,amber)]);
    letters(23,4,'M',M[0]-5,M[1]+4,amber);
   }
  }
  return t=>{
   const scale=type==='space-labelled-cone-quick'?1.6:1;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((t*scale-at)/len)));
  };
 }
 window.ExplainerSpatialArt=Object.freeze({draw});
})();
