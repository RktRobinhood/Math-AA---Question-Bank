(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-rate-'))return null;
  const scene=type.slice(10),blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  let move=()=>{};
  if(scene==='table'){
   const xs=[34,70,102,134,170,204];
   stroke('M14 53H215 M53 25V94',axis,2,7);
   ['h','1','0.1','0.01','−0.1','−0.01'].forEach((value,i)=>label(xs[i],42,value,axis,3+i*2.7));
   ['Slope','5','4.1','4.01','3.9','3.99'].forEach((value,i)=>label(xs[i],78,value,i?blue:axis,6+i*4.2));
  }else{
   const focus=scene==='solution'?3:2,y0=focus*focus, X=x=>91+53*(x-focus),Y=y=>72-(y-y0)*(focus===3?8:11), point=x=>[X(x),Y(x*x)];
   stroke('M13 100H209M18 104V13',axis,.6,3.8);
   label(205,113,scene==='hook'?'Time':'x',axis,5);
   label(scene==='hook'?46:12,13,scene==='hook'?'Distance':'y',axis,5);
   const coords=Array.from({length:39},(_,i)=>focus-1.23+i*.077);
   const curve=stroke(coords.filter(x=>Y(x*x)>=12&&Y(x*x)<=100).map((x,i)=>(i?'L':'M')+point(x).join(' ')).join(' '),blue,4,6);
   curve.dataset.rateCurve='true';
   const fixed=svg('circle',{cx:X(focus),cy:Y(y0),r:3.2,fill:blue,'data-rate-fixed':focus});show(fixed,8);
   const moving=svg('circle',{r:3.2,fill:brown,'data-rate-moving':''});image.append(moving);
   const secant=svg('path',{class:'exp-scale-axis','data-rate-secant':''});secant.style.stroke=brown;image.append(secant);
   const slope=2*focus, bounds=[focus-.67,focus+1.04];
   const tangent=stroke(bounds.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(y0+slope*(x-focus))).join(' '),purple,scene==='hook'?23:scene==='solution'?17:28,4);
   tangent.dataset.rateTangent=String(slope);
   move=t=>{
    const f=clamp((t-11)/(scene==='method'?17:12)),h=.987*(1-f)**2+.013;
    const [x,y]=point(focus+h);
    moving.dataset.rateMoving=String(h);
    moving.setAttribute('cx',x);moving.setAttribute('cy',y);
    secant.setAttribute('d','M'+X(focus)+' '+Y(y0)+'L'+x+' '+y);
    const alpha=scene==='solution'?0:clamp(t-10)*(1-clamp((t-(scene==='method'?27:22))/2));
    moving.setAttribute('opacity',alpha);secant.setAttribute('opacity',alpha);
   };
  }
  return time=>{
   const t=reduced()?100:time;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
   move(t);
  };
 }
 window.ExplainerDerivativeArt=Object.freeze({draw});
})();
