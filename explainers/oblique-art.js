/* True rational branches, with the pole kept outside each sampled interval. */
(()=>{
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type==='rational-quadratic-two-poles'||type==='rational-quadratic-hole')return quadratic(type,image,{svg,trace,clamp,reduced});
  if(!['rational-oblique-work','rational-oblique-try'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const work=type==='rational-oblique-work',pole=work?-2:1,coeff=work?-3:4,m=work?2:1,b=work?-1:-3;
  const lo=work?-7:-6,hi=work?4:8,yl=work?-14:-11,yh=work?9:10;
  const X=x=>17+186*(x-lo)/(hi-lo),Y=y=>108-94*(y-yl)/(yh-yl);
  const target=x=>m*x+b, fn=x=>target(x)+coeff/(x-pole);
  const add=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(d,col)=>{const p=add('path',{d,class:'exp-scale-axis',fill:'none'});if(col)p.style.stroke=col;return p;};
  const coords=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
  const axes=trace([ink('M'+coords(lo,0)+'L'+coords(hi,0)),ink('M'+coords(0,yl)+'L'+coords(0,yh))]);
  const blue='#356c84',amber='#a55c19';
  // Real separated marks, rather than a dash styling that competes with the
  // normalized stroke reveal. Both endpoints still sit on the exact line.
  const guideline=(x,y,u,v,name)=>{
   const length=Math.hypot(X(u)-X(x),Y(v)-Y(y));
   const count=Math.max(2,Math.round((length+4)/9)), width=.57, scale=count-1+width;
   const p=i=>coords(x+(u-x)*i/scale,y+(v-y)*i/scale);
   return Array.from({length:count},(_,i)=>{
    const dash=ink('M'+p(i)+'L'+p(i+width),blue);
    dash.setAttribute('data-oblique-guide',name);return dash;
   });
  };
  const guidelines=trace([...guideline(pole,yl,pole,yh,'vertical'),
   ...guideline(Math.max(lo,(yl-b)/m),Math.max(yl,target(lo)),Math.min(hi,(yh-b)/m),Math.min(yh,target(hi)),'slant')]);
  const branch=(l,r)=>{
   const pts=Array.from({length:121},(_,i)=>l+(r-l)*i/120).map(x=>[x,fn(x)]).filter(([,y])=>yl<=y&&y<=yh);
   return ink('M'+pts.map(([x,y])=>coords(x,y)).join('L'),amber);
  };
  const path=trace([branch(lo,pole-.02),branch(pole+.02,hi)]);
  const label=add('text',{x:X(pole),y:120,fill:'currentColor','text-anchor':'middle','font-size':'11'});
  label.textContent=String(pole).replace('-','−');
  const f=(t,s,d)=>reduced()?1:clamp((t-s)/d);
  return t=>{
   axes.draw(f(t,1,6));guidelines.draw(f(t,5,8));path.draw(f(t,10,13));
   label.setAttribute('opacity',String(f(t,15,4)));
  };
 }
 function quadratic(type,image,{svg,trace,clamp,reduced}){
  image.setAttribute('viewBox','0 0 220 124');
  const hole=type==='rational-quadratic-hole',lo=-6,hi=6,yl=-1.85,yh=1.85;
  const X=x=>17+186*(x-lo)/(hi-lo),Y=y=>108-94*(y-yl)/(yh-yl);
  const pts=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
  const add=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(path,kind,color)=>{const p=add('path',{d:path,'data-rational-quadratic':kind,class:'exp-scale-axis',fill:'none'});p.style.stroke=color;return p;};
  const axes=trace([ink('M'+pts(lo,0)+'L'+pts(hi,0),'x-axis','#706968'),ink('M'+pts(0,yl)+'L'+pts(0,yh),'y-axis','#706968')]);
  const breaks=hole?[-2]:[-2,2],guides=[],features=[];
  const dash=(x,y,u,v)=>{for(let i=0;i<12;i++){
   const a=i/12,b=a+.046;
   guides.push(ink('M'+pts(x+a*(u-x),y+a*(v-y))+'L'+pts(x+b*(u-x),y+b*(v-y)),'asymptote','#356c84'));
  }};
  dash(lo,0,hi,0);
  for(const x of breaks)dash(x,yl,x,yh);
  const guide=trace(guides);
  const fn=x=>hole?1/(x+2):(x+1)/(x*x-4);
  const ranges=hole?[[lo,-2.015],[-1.985,1.76],[2.24,hi]]:[[lo,-2.015],[-1.985,1.985],[2.015,hi]];
  const branches=trace(ranges.map(([l,r])=>{
   const range=Array.from({length:251},(_,i)=>l+(r-l)*i/250).map(x=>[x,fn(x)]).filter(([,y])=>yl<=y&&y<=yh);
   return ink('M'+range.map(([x,y])=>pts(x,y)).join('L'),'branch','#a55c19');
  }));
  function point(x,y,kind,open=false){
   const el=add('circle',{cx:X(x),cy:Y(y),r:open?3.5:2.7,'data-rational-quadratic':kind,fill:open?'none':'#a55c19',stroke:'#a55c19','stroke-width':open?1.8:0,opacity:0});features.push(el);
  }
  if(hole){point(2,.25,'hole',true);point(0,.5,'y-intercept');}
  else {point(-1,0,'x-intercept');point(0,-.25,'y-intercept');}
  for(const x of breaks){
   const label=add('text',{x:X(x),y:120,'text-anchor':'middle','font-size':'11',fill:'currentColor',opacity:0});
   label.textContent=x===-2?'−2':'2';features.push(label);
  }
  const f=(t,s,d)=>reduced()?1:clamp((t-s)/d);
  return t=>{axes.draw(f(t,1,6));guide.draw(f(t,5,8));branches.draw(f(t,10,13));for(const e of features)e.setAttribute('opacity',String(f(t,22,2)));};
 }
 window.ExplainerObliqueArt=Object.freeze({draw});
})();
