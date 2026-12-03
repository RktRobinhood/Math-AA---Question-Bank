(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-stationary-'))return null;
  const scene=type.slice(16),blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  function curve(lo,hi,X,Y,c,t){
   const pts=Array.from({length:51},(_,i)=>lo+(hi-lo)*i/50);
   return stroke(pts.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(x)).join(' '),c,t,9);
  }
  if(scene==='three'){
   const shapes=[[38,x=>40+16*x*x,'+  0  −',blue],[110,x=>61-16*x*x,'−  0  +',purple],[181,x=>50-15*x**3,'+  0  +',brown]];
   shapes.forEach(([base,Y,sign,c],i)=>{
    curve(-1.1,1.1,x=>base+x*25,Y,c,2+i*4).dataset.stationaryShape=String(i);
    stroke('M'+(base-16)+' '+Y(0)+'h32',axis,12+i*4,4);
    show(svg('circle',{cx:base,cy:Y(0),r:3.1,fill:c}),15+i*4);
    label(base,95,sign,axis,18+i*4);
   });
  }else{
   const end=scene==='endpoints',X=x=>25+(x+(end?1:0))*42,f=end?x=>x**3-3*x*x:x=>x**3-6*x*x+9*x+2,Y=y=>end?39-11*y:94-9*y;
   curve(end?-1:0,end?3:4,X,x=>Y(f(x)),blue,2);
   if(end)stroke('M25 39H193',axis,4,4);
   const pts=end?[[-1,-4,'end'],[0,0,'peak'],[2,-4,'min'],[3,0,'end']]:[[1,6,'peak'],[3,2,'min']];
   pts.forEach(([x,y,kind],i)=>{
    const at=10+4*i,c=kind==='end'?brown:purple;
    show(svg('circle',{cx:X(x),cy:Y(y),r:3.4,fill:c,'data-stationary-candidate':x,'data-candidate-kind':kind}),at);
    label(X(x),Y(y)+(kind==='min'||y<0?15:-10),'('+String(x).replace('-','−')+', '+String(y).replace('-','−')+')',c,at+1);
   });
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerStationaryArt=Object.freeze({draw});
})();
