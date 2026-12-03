(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-sign-'))return null;
  const scene=type.slice(10),up='#356c84',down='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  function curve(lo,hi,X,Y,c,t,tag){
   const pts=Array.from({length:31},(_,i)=>lo+(hi-lo)*i/30);
   const p=stroke(pts.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(x)).join(' '),c,t,6);
   p.dataset.slopeSign=tag;
  }
  if(scene==='flat'){
   const X=x=>50+x*32,Z=x=>171+x*32;
   curve(-1.1,0,X,x=>50+20*x*x,up,2,'+');
   curve(0,1.1,X,x=>50+20*x*x,down,8,'-');
   curve(-1.1,0,Z,x=>58-14*x**3,up,3,'+');
   curve(0,1.1,Z,x=>58-14*x**3,up,9,'+');
   for(const [x,y] of [[50,50],[171,58]]){
    show(svg('circle',{cx:x,cy:y,r:3,fill:axis}),15);
    stroke('M'+(x-12)+' '+y+'h24',axis,16,2);
   }
   label(40,99,'+   0   −',axis,18);label(161,99,'+   0   +',axis,18);
  }else{
   const solved=scene==='solved',a=solved?-2:0,b=solved?-1:1,c=solved?1:3,d=solved?2:4;
   const X=x=>18+(x-a)*46,Y=x=>solved?48-9*(-(x**3)+3*x):76-7*(x**3-6*x*x+9*x+2);
   const signs=solved?['−','+','−']:['+','−','+'];
   stroke('M18 94H202',axis,0,3);
   [[a,b],[b,c],[c,d]].forEach(([l,r],i)=>{const s=signs[i],color=s==='+'?up:down;
    curve(l,r,X,Y,color,4+i*6,s);label(X((l+r)/2),111,s,color,10+i*6);
   });
   [b,c].forEach((x,i)=>{
    const at=10+6*i;
    show(svg('circle',{cx:X(x),cy:Y(x),r:3,fill:axis,'data-sign-boundary':x}),at);
    stroke('M'+X(x)+' 90v8',axis,at,2);label(X(x),109,String(x).replace('-','−'),axis,at+2);
   });
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerDerivativeSignArt=Object.freeze({draw});
})();
