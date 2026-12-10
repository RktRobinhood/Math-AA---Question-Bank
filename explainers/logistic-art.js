/* True model curves and transformed coordinates, traced on the shared pen board. */
(() => {
 'use strict';
 const types=['logistic-lake','logistic-model-shapes','logistic-power-line','logistic-try','logistic-reveal','logistic-summary','linearising-power-opener','linearising-exponential-reveal','half-life-marker','half-life-target','logarithmic-score','logarithmic-score-target','logistic-pond-opener','logistic-pond-target'];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const blue='#356c84',amber='#a55c19';
  const ink=(d,color,attrs={})=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   if(color)p.style.stroke=color;image.append(p);return p;
  };
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const grid=(l,top,w,h,x0,x1,y0,y1)=>{
   const X=x=>l+w*(x-x0)/(x1-x0),Y=y=>top+h*(y1-y)/(y1-y0);
   const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
   const line=(x,y,a,b,color,attrs)=>ink('M'+p(x,y)+'L'+p(a,b),color,attrs);
   const axes=()=>[line(x0,0,x1,0),line(0,y0,0,y1)];
   const curve=(a,b,f,color,attrs)=>{
    const points=Array.from({length:65},(_,i)=>a+(b-a)*i/64).map(x=>p(x,f(x)));
    return ink('M'+points.join('L'),color,attrs);
   };
   const dashed=(x,y,a,b,attrs)=>ink(Array.from({length:16},(_,i)=>{
    const u=i/16,v=(i+.55)/16;
    return 'M'+p(x+(a-x)*u,y+(b-y)*u)+'L'+p(x+(a-x)*v,y+(b-y)*v);
   }).join(''),amber,attrs);
   const point=(x,y,attrs)=>ink('M'+(X(x)+2.1).toFixed(2)+' '+Y(y).toFixed(2)+'a2.1 2.1 0 1 1-4.2 0a2.1 2.1 0 1 1 4.2 0',amber,attrs);
   return {axes,curve,dashed,point,line};
  };
  const P=x=>1200/(1+19*Math.exp(-.4*x)), half=Math.log(19)/.4;
  const fish=(x,y)=>{
   const d=`M${x} ${y}q5 -6 11 0q-6 6 -11 0l-4 -4v8z`;
   return ink(d,blue);
  };
  if(type==='logistic-lake'){
   cue(0,5,[ink('M7 34Q24 29 42 35T72 33Q70 79 56 94Q35 105 13 83Z',blue)]);
   cue(5,5,[fish(22,51),fish(44,70),fish(26,81)]);
   cue(10,6,[fish(43,48),fish(52,57),fish(47,84),fish(20,66)]);
   const g=grid(80,15,69,90,0,20,0,1300);
   cue(10,3,g.axes());
   cue(13,7,[g.curve(0,20,P,blue)]);
   cue(15,5,[g.dashed(0,1200,20,1200)]);
   const power=grid(158,12,55,40,0,4,0,22),loglog=grid(158,72,55,40,0,1.4,0,5);
   cue(16,4,[...power.axes(),power.curve(0,4,x=>.65*x**2.5,amber)]);
   cue(20,4,[ink('M186 55v13m-3-4 3 4 3-4',amber),...loglog.axes(),loglog.curve(0,1.4,x=>Math.log(.65)+2.5*x,blue)]);
  }else if(type==='logistic-pond-opener'||type==='logistic-pond-target'){
   const target=type==='logistic-pond-target',pond=t=>500/(1+4*Math.exp(-.5*t)),hit=2*Math.log(4);
   const g=grid(target?22:86,12,target?175:113,91,0,14,0,550);
   const label=(x,y,t)=>{const a=svg('text',{x,y,fill:'currentColor','font-size':'10','text-anchor':'middle'});a.textContent=t;image.append(a);};
   label(207,115,'t');label(target?18:82,11,'P');
   if(!target){
    cue(0,5,[ink('M7 34Q24 29 42 35T72 33Q70 79 56 94Q35 105 13 83Z',blue)]);
    cue(5,6,[fish(22,51),fish(44,70),fish(26,81),fish(50,53)]);
   }
   cue(0,4,g.axes());
   cue(4,9,[g.curve(0,14,pond,blue),g.point(0,100)]);
   cue(14,7,[g.dashed(0,500,14,500,{'data-pond-capacity':'500'})]);
   if(target)cue(21,8,[g.dashed(0,250,hit,250),g.dashed(hit,0,hit,250),g.point(hit,250,{'data-pond-crossing':String(hit)})]);
  }else if(type==='logarithmic-score'||type==='logarithmic-score-target'){
   const target=type==='logarithmic-score-target',s=t=>(target?25:22)+(target?8:6)*Math.log(t);
   const g=grid(19,10,177,89,1,8,20,45);
   const label=(x,y,t)=>{const a=svg('text',{x,y,fill:'currentColor','font-size':'10','text-anchor':'middle'});a.textContent=t;image.append(a);};
   label(16,10,'S');label(201,112,'t');label(19,114,'1');label(196,114,'8');
   cue(0,3,[g.line(1,20,8,20),g.line(1,20,1,45)]);
   cue(3,8,[g.curve(1,8,s,blue)]);
   if(!target){label(44,114,'2');label(95,114,'4');cue(7,11,[1,2,4,8].flatMap(t=>[g.point(t,s(t)),...(t>1?[g.dashed(t,20,t,s(t))]:[])]));}
   else{const hit=Math.exp(1.5);cue(11,11,[g.dashed(1,37,hit,37),g.dashed(hit,20,hit,37),g.point(hit,37)]);}
  }else if(type==='half-life-marker'||type==='half-life-target'){
   const target=type==='half-life-target',H=target?6:4,amount=target?96:80;
   const curve=t=>amount*.5**(t/H), tmax=target?20:14;
   const g=grid(19,10,177,89,0,tmax,0,amount*1.14);
   const times=target?[0,12,18]:[0,4,8,12];
   const label=(x,y,t)=>{const a=svg('text',{x,y,fill:'currentColor','font-size':'10','text-anchor':'middle'});a.textContent=t;image.append(a);};
   label(16,10,'N');label(201,112,'t');
   if(!target){label(70,114,'4');label(120,114,'8');label(171,114,'12');}
   cue(0,3,g.axes());
   cue(3,8,[g.curve(0,tmax,curve,blue)]);
   cue(7,10,times.flatMap(t=>[g.point(t,curve(t)),...(t>0?[g.dashed(t,0,t,curve(t))]:[])]));
   if(target){const hit=6*Math.log2(6);cue(17,7,[g.dashed(0,16,hit,16),g.dashed(hit,0,hit,16),g.point(hit,16)]);}
  }else if(type==='linearising-power-opener'){
   const raw=grid(15,13,87,87,0,2.1,0,22),straight=grid(119,13,86,87,-.8,.8,0,3.2);
   const slope=2.5,shift=1.2,power=x=>Math.exp(shift)*x**slope,observed=[.7,1,1.4,1.9];
   const label=(x,y,t)=>{const a=svg('text',{x,y,fill:'currentColor','font-size':'10','text-anchor':'middle'});a.textContent=t;image.append(a);};
   label(56,116,'x, y'); label(162,116,'ln x, ln y');
   cue(0,3,[...raw.axes(),...straight.axes()]);
   cue(3,8,[raw.curve(0,2.1,power,blue),...observed.map(x=>raw.point(x,power(x)))]);
   cue(11,8,[straight.curve(-.48,.76,x=>shift+slope*x,blue),...observed.map(x=>straight.point(Math.log(x),Math.log(power(x))))]);
  }else if(type==='linearising-exponential-reveal'){
   const g=grid(19,10,182,93,0,2.15,0,3.2);
   const label=(x,y,t)=>{const a=svg('text',{x,y,fill:'currentColor','font-size':'10','text-anchor':'middle'});a.textContent=t;image.append(a);};
   label(13,10,'ln y'); label(203,114,'x');
   cue(0,4,g.axes());
   cue(4,8,[0,1,2].map(x=>g.point(x,Math.log(5*2**x))));
   cue(12,9,[g.curve(0,2.15,x=>Math.log(5)+x*Math.log(2),blue)]);
  }else if(type==='logistic-power-line'){
   const g=grid(18,9,183,101,-.4,1.3,-.25,4.7);
   cue(0,5,g.axes());
   cue(5,12,[g.curve(-.4,1.3,x=>2.5*x+1.2,blue)]);
   cue(17,11,[g.point(0,1.2,{'data-log-intercept':'1.2'}),g.dashed(0,1.2,1,1.2),g.dashed(1,1.2,1,3.7),g.point(1,3.7)]);
  }else if(type==='logistic-try'||type==='logistic-reveal'){
   const g=grid(18,10,186,101,0,20,0,1300);
   cue(0,4,g.axes());
   cue(4,8,[g.curve(0,20,P,blue,{'data-population-model':'1200/(1+19e^(-.4t))'})]);
   if(type==='logistic-reveal'){
    cue(12,7,[g.dashed(0,1200,20,1200,{'data-ceiling':'1200'}),g.point(0,60,{'data-initial':'60'})]);
    cue(19,11,[g.dashed(0,600,half,600),g.dashed(half,0,half,600),g.point(half,600,{'data-crossing-month':String(half)})]);
   }
  }else{
   const mode=type==='logistic-summary';
   const g=grid(6,14,64,92,0,20,0,1300),h=grid(77,14,64,92,0,6,0,82);
   const power=grid(148,11,64,40,0,4,0,22),loglog=grid(148,73,64,40,0,1.4,0,5);
   cue(0,3,[...g.axes(),...h.axes(),...power.axes(),...loglog.axes()]);
   cue(3,8,[g.curve(0,20,P,blue),g.dashed(0,1200,20,1200)]);
   cue(11,7,[h.curve(0,6,mode?x=>5*1.5**x:x=>80*.5**(x/2),blue)]);
   cue(18,9,[power.curve(0,4,x=>.65*x**2.5,amber)]);
   cue(27,11,[ink('M180 55v13m-3-4 3 4 3-4',amber),loglog.curve(0,1.4,x=>Math.log(.65)+2.5*x,blue)]);
  }
  return t=>{
   const scale=type==='logistic-summary'?2.5:1;
   queue.forEach(([at,len,pen])=>pen.draw(reduced()?1:clamp((t*scale-at)/len)));
  };
 }
 window.ExplainerLogisticArt=Object.freeze({draw});
})();
