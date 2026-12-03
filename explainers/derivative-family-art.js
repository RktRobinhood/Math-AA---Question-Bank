(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='calc-derivative-family')return null;
   image.setAttribute('viewBox','0 0 220 119');
   const panels=[
     {offset:4,title:'sin x',f:Math.sin,d:Math.cos,lo:0,hi:Math.PI,level:48,scale:28,x:0.16,end:Math.PI/2,color:'#356c84'},
     {offset:76,title:'eˣ',f:Math.exp,d:Math.exp,lo:-1.3,hi:1.04,level:70,scale:16,x:-.92,end:.74,color:'#995c19'},
     {offset:148,title:'ln x',f:Math.log,d:x=>1/x,lo:.3,hi:3.3,level:53,scale:17,x:.68,end:2.9,color:'#6f5495'},
   ];
   function line(d,color){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=color;image.append(n);return n;}
   const renders=panels.map(({offset,title,f,d,lo,hi,level,scale,x,end,color},i)=>{
     const X=t=>offset+7+(t-lo)*51/(hi-lo),Y=y=>level-y*scale;
     const frame=svg('rect',{x:offset,y:3,width:68,height:95,rx:9,fill:'none',stroke:'#9a929051'});
     const axisX=i===1?X(0):X(lo);
     image.append(frame);line('M'+(offset+4)+' '+level+'h60 M'+axisX+' 11v70','#9a9290');
     const series=Array.from({length:69},(_,j)=>lo+(hi-lo)*j/68);
     const ink=trace([line(series.map((t,j)=>(j?'L':'M')+X(t)+' '+Y(f(t))).join(' '),color)]);
     const path=at=>{
       const px=X(at),py=Y(f(at)),slope=-scale*d(at)*(hi-lo)/51,dx=10/Math.hypot(1,slope);
       return 'M'+(px-dx)+' '+(py-slope*dx)+'L'+(px+dx)+' '+(py+slope*dx);
     };
     const earlier=line(path(x),color);earlier.style.strokeDasharray='2 2';
     const tangent=line('',color);tangent.dataset.slopeDemo=title;tangent.style.strokeWidth='2';
     const dot=svg('circle',{r:2.5,fill:color});image.append(dot);
     const label=svg('text',{x:offset+34,y:92,'text-anchor':'middle'});label.textContent=title;label.style.fill=color;image.append(label);
     return t=>{
       ink.draw(clamp((t-(1+i*3))/7));
       const reveal=clamp((t-(9+i*3))/.7), p=clamp((t-(9+i*3))/7), at=x+(end-x)*p;
       earlier.setAttribute('opacity',String(.6*clamp(p*3)));
       tangent.setAttribute('d',path(at));
       tangent.setAttribute('opacity',reveal);dot.setAttribute('opacity',reveal);
       dot.setAttribute('cx',X(at));dot.setAttribute('cy',Y(f(at)));
     };
   });
   return seconds=>renders.forEach(show=>show(reduced()?100:seconds));
 }
 window.ExplainerDerivativeFamilyArt=Object.freeze({draw});
})();
