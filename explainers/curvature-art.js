(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!type.startsWith('calc-curvature-'))return null;
   image.setAttribute('viewBox','0 0 220 119');
   const parts=[],blue='#356c84',ochre='#995c19',purple='#6f5495',muted='#8a8078';
   const path=(d,c)=>{const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);return n;};
   const ink=(d,c,t,len)=>{const p=path(d,c),stroke=trace([p]);parts.push(s=>stroke.draw(clamp((s-t)/len)));return p;};
   function label(x,y,value,c,t){
     const n=svg('text',{x,y,'text-anchor':'middle'});n.style.fill=c;n.textContent=value;image.append(n);
     parts.push(s=>n.setAttribute('opacity',clamp(s-t)));
   }
   function sampled(lo,hi,X,Y,f){
     return Array.from({length:48},(_,i)=>{const x=lo+(hi-lo)*i/47;return (i?'L':'M')+X(x)+' '+Y(f(x));}).join(' ');
   }
   function tangent(X,Y,f,d,from,to,color,t){
     const n=path('',color);n.dataset.curvatureTangent='';n.style.strokeWidth='2';
     const dot=svg('circle',{r:2.5,fill:color});image.append(dot);
     parts.push(s=>{
       const x=from+(to-from)*clamp((s-t)/10),cx=X(x),cy=Y(f(x));
       const slope=-(Y(0)-Y(1))*d(x)/(X(1)-X(0)),half=13/Math.hypot(1,slope);
       n.setAttribute('d','M'+(cx-half)+' '+(cy-half*slope)+'L'+(cx+half)+' '+(cy+half*slope));
       dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);
       [dot,n].forEach(el=>el.setAttribute('opacity',clamp(s-t)));
     });
   }
   if(type==='calc-curvature-rise'){
     const x1=x=>10+38*x,x2=x=>119+38*x,Y=y=>88-16*y;
     const a=x=>x*x,b=x=>4*x-x*x;
     ink('M10 15V88H96 M119 15V88H205',muted,1,3);
     ink(sampled(0,2,x1,Y,a),blue,2,7);ink(sampled(0,2,x2,Y,b),ochre,4,7);
     tangent(x1,Y,a,x=>2*x,.24,1.76,blue,10);tangent(x2,Y,b,x=>4-2*x,.29,1.76,ochre,12);
     label(54,107,'slope grows',blue,19);label(163,107,'slope shrinks',ochre,22);
   }else if(type==='calc-curvature-flat'){
     const X=x=>110+47*x,Y=y=>88-16*y,f=x=>x**4;
     ink('M24 88H196 M110 88V12',muted,0,3);
     ink(sampled(-1.43,0,X,Y,f),blue,3,7);
     ink(sampled(0,1.43,X,Y,f),blue,10,7);
     tangent(X,Y,f,x=>4*x**3,0,0,purple,17);
     label(110,106,'0',purple,19);label(53,106,'up',blue,20);label(167,106,'up',blue,21);
   }else if(type==='calc-curvature-main'||type==='calc-curvature-classify'){
     const X=x=>110+39*x,Y=y=>83-24*y,f=x=>1.5*x*x-.25*x**4;
     ink('M20 83H199 M110 83V16',muted,0,2);
     ink(sampled(-2.2,-1,X,Y,f),ochre,2,5);
     ink(sampled(-1,1,X,Y,f),blue,7,5);
     ink(sampled(1,2.2,X,Y,f),ochre,12,5);
     for(const x of [-1,1]){
       const dot=svg('circle',{cx:X(x),cy:Y(f(x)),r:2.7,fill:purple});image.append(dot);
       parts.push(s=>dot.setAttribute('opacity',clamp(s-17)));
       ink('M'+X(x)+' '+Y(f(x))+'V83',purple,17,3);
       label(X(x),101,String(x).replace('-','−'),purple,20);
       if(type==='calc-curvature-classify')tangent(X,Y,f,x=>3*x-x**3,x,x,purple,20);
     }
     if(type==='calc-curvature-main'){
       label(44,100,'down',ochre,20);label(110,100,'up',blue,21);label(175,100,'down',ochre,22);
     }
   }else if(type==='calc-curvature-stationary'){
     const X=x=>110+46*(x-1),Y=y=>63-17*(y-1),f=x=>(x-1)**3+1;
     ink('M28 80H196 M64 94V12',muted,0,2);
     ink(sampled(-.35,1,X,Y,f),ochre,3,7);ink(sampled(1,2.35,X,Y,f),blue,10,7);
     tangent(X,Y,f,x=>3*(x-1)**2,1,1,purple,17);
     ink('M110 63V80',purple,18,2);label(110,101,'1',purple,20);
     label(57,106,'down',ochre,20);label(165,106,'up',blue,21);
   }else if(type==='calc-curvature-switch'){
     const X=x=>17+x*42,Y=y=>89-155*y,f=x=>x*Math.exp(-x);
     ink('M17 15V89H207',muted,0,2);
     ink(sampled(0,2,X,Y,f),ochre,2,6);ink(sampled(2,4.35,X,Y,f),blue,8,6);
     const dot=svg('circle',{cx:X(2),cy:Y(f(2)),r:3,fill:purple});image.append(dot);
     parts.push(s=>dot.setAttribute('opacity',clamp(s-14)));
     ink('M'+X(2)+' '+Y(f(2))+'V89',purple,15,3);
     label(X(2),105,'2',purple,18);label(54,105,'down',ochre,19);label(150,105,'up',blue,20);
   }else return null;
   return s=>parts.forEach(run=>run(reduced()?100:s));
 }
 window.ExplainerCurvatureArt=Object.freeze({draw});
})();
