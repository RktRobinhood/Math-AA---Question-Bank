/* True sine heights and a bounded interval expose every solution, including a tangent hit. */
(() => {
 'use strict';
 const types=['trig-equation-hook','trig-equation-three','trig-equation-two-turns-blank',
  'trig-equation-two-turns-reveal','trig-equation-four-outside','trig-interval-buoy-sweep','trig-interval-cosine-check'];
 const blue='#356c84',amber='#a55c19',quiet='#776e69',tau=2*Math.PI;
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const f=p=>p.map(x=>x.toFixed(3)).join(' ');
  const path=(...p)=>'M'+p.map(f).join('L');
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const line=(p,q,color,attrs)=>ink(path(p,q),color,attrs);
  const circle=([x,y],r,color,attrs)=>ink(`M${x+r} ${y}a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0`,color,attrs);
  const dash=(p,q,color,attrs)=>ink(Array.from({length:14},(_,i)=>{
   const at=v=>p.map((x,j)=>x+(q[j]-x)*v/14);
   return path(at(i),at(i+.55));
  }).join(''),color,attrs);
  const on=([x,y],r,t)=>[x+r*Math.cos(t),y-r*Math.sin(t)];
  const labels=(at,len,text,[x,y],color)=>{
   const host=svg('g',{});image.append(host);const writes=[];
   [...text].forEach((ch,i)=>{
    const target=svg('g',{});host.append(target);const w=window.ExplainerPenStrokes?.mount(target,ch);
    if(!w)return;
    const letter=target.firstChild;letter.removeAttribute('class');
    letter.setAttribute('x',String(x+6*i));letter.setAttribute('y',String(y));
    letter.setAttribute('width','6');letter.setAttribute('height','11');letter.style.width='6px';letter.style.height='11px';
    for(const p of letter.querySelectorAll('path')){p.style.fill='none';p.style.stroke=color;p.style.strokeWidth='1.8';p.style.strokeLinecap='round';}
    writes.push(w);
   });
   queue.push([at,len,{draw:q=>writes.forEach((w,i)=>w.draw(clamp(q*writes.length-i)))}]);
  };
  const poly=(go,a,b)=>path(...Array.from({length:91},(_,i)=>go(a+(b-a)*i/90)));
  if(type==='trig-interval-buoy-sweep'||type==='trig-interval-cosine-check'){
   const buoy=type==='trig-interval-buoy-sweep',end=buoy?8:11,left=20,right=204;
   const low=buoy?7:0,high=buoy?17:6,target=buoy?14:4;
   const value=x=>buoy?12+4*Math.sin(x):3+2*Math.cos(x);
   const p=(x,y)=>[left+(right-left)*x/end,105-87*(y-low)/(high-low)];
   const cross=(buoy?[1,5,13]:[1,5,7]).map(n=>n*Math.PI/(buoy?6:3));
   cue(0,3,[line(p(0,low),p(end,low),quiet),line(p(0,low),p(0,high),quiet),dash(p(end,low),p(end,high),quiet)]);
   cue(2,3,[dash(p(0,target),p(end,target),amber,{'data-interval-target':String(target)})]);
   cue(4,8,[ink(poly(x=>p(x,value(x)),0,end),blue,{'data-interval-model':type})]);
   labels(3,3,'0',[17,107],quiet);
   labels(3,3,String(end),[end<10?201:196,107],quiet);
   labels(4,3,String(target),[target>=10?1:7,p(0,target)[1]-5],amber);
   cross.forEach((x,i)=>cue(6+i*2.7,3,[circle(p(x,target),2.6,amber,{'data-interval-crossing':String(x)}),
    dash(p(x,low),p(x,target),quiet)]));
  }else if(type==='trig-equation-hook'||type==='trig-equation-three'){
   const O=[53,64],r=37,L=113,R=208,spot=u=>[L+(R-L)*u/tau,O[1]-r*Math.sin(u)];
   const lower=[L,spot(Math.PI/6)[1]],one=[L,O[1]-r];
   const base=[circle(O,r,quiet),
    line([O[0]-r-7,O[1]],[O[0]+r+7,O[1]],quiet),line([O[0],O[1]-r-7],[O[0],O[1]+r+7],quiet),
    line([L,O[1]],[R+3,O[1]],quiet),line([L,19],[L,108],quiet)];
   cue(0,5,base);
   cue(4,5,[dash([O[0]-r,lower[1]],[R,lower[1]],amber,{'data-sine-target':'.5'})]);
   if(type==='trig-equation-hook'){
    const radius=ink('',blue,{'data-rotating-radius':'true'}),wave=ink('',blue,{'data-revealed-wave':'true'});
    const point=svg('circle',{r:'2.2',fill:blue});image.append(point);
    const hits=[[Math.PI/6,.5],[5*Math.PI/6,.5]].map(([u,y])=>{
     const [cx,cy]=spot(u),marker=svg('circle',{r:'2.2',cx,cy,fill:amber,opacity:'0',
      'data-hook-crossing':String(u),'data-hit-height':String(y)});image.append(marker);return {u,marker};
    });
    queue.push([5,15,{draw:z=>{
     const u=tau*z,p=on(O,r,u);
     radius.setAttribute('d',path(O,p));radius.setAttribute('data-radians',String(u));radius.setAttribute('opacity',String(clamp(z*12)));
     wave.setAttribute('d',poly(spot,0,u));point.setAttribute('cx',String(p[0]));point.setAttribute('cy',String(p[1]));
     point.setAttribute('opacity',String(clamp(z*12)));
     hits.forEach(({u:t,marker})=>marker.setAttribute('opacity',String(clamp((u-t)*3))));
    }}]);
   }else{
    cue(8,9,[ink(poly(spot,0,tau),blue)]);
    cue(13,5,[dash([O[0],one[1]],[R,one[1]],blue,{'data-sine-target':'1'})]);
    const points=[Math.PI/6,Math.PI/2,5*Math.PI/6];
    points.forEach((u,i)=>{
     const y=Math.sin(u),color=i===1?blue:amber;
     cue(17+i*3,5,[circle(on(O,r,u),2.3,color),circle(spot(u),2.4,color,
      {'data-trig-crossing':String(u),'data-hit-height':String(y),'data-hit-kind':i===1?'tangent':'crossing'})]);
    });
    labels(24,5,'2π',[197,67],quiet);
   }
  }else{
   const inside=type!=='trig-equation-four-outside',blank=type==='trig-equation-two-turns-blank';
   const O=[16,63],R=204,H=38,target=Math.sqrt(3)/2,domain=inside?2*tau:tau;
   const project=(u,y)=>[O[0]+(R-O[0])*u/domain,O[1]-H*y];
   const spot=u=>project(u,Math.sin(inside?u:2*u));
   const rangeEdge=u=>dash(project(u,-1.06),project(u,1.10),quiet,{'data-interval-edge':String(u)});
   cue(0,4,[line(O,[R+5,O[1]],quiet),line([O[0],16],[O[0],108],quiet),rangeEdge(domain),
    dash(project(domain/2,-1.06),project(domain/2,1.1),quiet,{'data-whole-turn-boundary':String(domain/2)})]);
   labels(3,4,'0',[O[0]-3,107],quiet);
   labels(5,4,inside?'2π':'π',[R/2+4,107],quiet);
   labels(6,4,inside?'4π':'2π',[R-6,107],quiet);
   labels(7,4,inside?'2x':'x',[R+2,66],quiet);
   if(!blank){
    cue(4,6,[dash(project(0,target),project(domain,target),amber,{'data-sine-target':String(target)})]);
    cue(7,9,[ink(poly(spot,0,domain/2),blue,{'data-sine-cycle':'1'})]);
    cue(15,9,[ink(poly(spot,domain/2,domain),blue,{'data-sine-cycle':'2'})]);
    [Math.PI/3,2*Math.PI/3,7*Math.PI/3,8*Math.PI/3].forEach((u,i)=>{
     const t=inside?u:u/2;
     cue(14+i*4,5,[circle(spot(t),2.5,amber,{'data-trig-crossing':String(t),'data-trig-turn':String(i<2?1:2)})]);
    });
   }
  }
  return t=>{
   const time=type==='trig-equation-four-outside'?t*3.1:t;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((time-at)/len)));
  };
 }
 window.ExplainerTrigEquationArt=Object.freeze({draw});
})();
