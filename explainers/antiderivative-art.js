(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-integral-'))return null;
  const scene=type.slice(14),blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  const sample=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const drawPath=(xs,X,Y)=>xs.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(x)).join(' ');
  let move=()=>{};
  if(scene==='tank'){
   const water=svg('rect',{x:25,y:84,width:57,height:15,fill:blue,'fill-opacity':.38,'data-integral-water':''});
   image.append(water);stroke('M24 49V100H83V49',axis,1,7);stroke('M31 27H55V42',blue,3,7);
   stroke('M114 95H207M115 96V27',axis,2,7);
   label(126,21,'Rate',axis,6);label(197,110,'Time',axis,7);
   const area=svg('path',{fill:blue,'fill-opacity':.23,'data-integral-fill':''});image.append(area);
   stroke('M115 86L203 32',blue,7,5);
   move=t=>{
    const f=clamp((t-8)/15),x=115+88*f,y=86-54*f,dy=27*(.25*f+.75*f*f);
    water.setAttribute('y',84-dy);water.setAttribute('height',15+dy);
    area.setAttribute('d','M115 95V86L'+x+' '+y+'V95Z');
   };
  }else if(scene==='family'){
   const X=x=>17+x*76,Y=y=>107-y*6.2,F=(x,c)=>x**3+x*x/2+c;
   for(const [i,c] of [5.5,8.5,11.5].entries()){
    const p=stroke(drawPath(sample(0,2.4,48).filter(x=>Y(F(x,c))>14),X,x=>Y(F(x,c))),axis,2+i*4,7);
    p.style.strokeOpacity='.52';
   }
   stroke(drawPath(sample(0,2.4,48).filter(x=>Y(F(x,8.5))>14),X,x=>Y(F(x,8.5))),blue,19,9).dataset.integralFamily='selected';
   show(svg('circle',{cx:X(1),cy:Y(10),r:3,fill:purple,'data-integral-point':'1,10'}),20);
   label(X(1)+34,Y(10)+8,'(1, 10)',purple,24);
  }else{
   const solved=scene==='area',X=x=>28+x*42,Y=y=>93-y*15,f=x=>4*x-x*x;
   const shade=svg('path',{d:drawPath(sample(0,4,50),X,x=>Y(f(x)))+'Z',fill:blue,'fill-opacity':.24,'data-integral-region':''});
   show(shade,solved?10:4);
   stroke('M16 93H208',axis,0,3);stroke(drawPath(sample(0,4,50),X,x=>Y(f(x))),blue,1,7);
   for(const x of [0,4]){
    show(svg('circle',{cx:X(x),cy:Y(0),r:2.6,fill:brown}),5);
    label(X(x),109,solved?String(x):'?',axis,7);
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
   move(t);
  };
 }
 window.ExplainerAntiderivativeArt=Object.freeze({draw});
})();
