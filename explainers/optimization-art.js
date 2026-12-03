(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-opt-'))return null;
  const scene=type.slice(9),blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  const rect=(x,y,w,h)=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
  if(scene==='boxes'){
   [[24,.76,axis],[89,1,blue],[159,1.27,axis]].forEach(([x,ratio,c],i)=>{
    const w=30*ratio,h=30/(ratio*ratio),y=76-h,dx=w*.34,dy=w*.23;
    const front='M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
    const depth='M'+x+' '+y+'l'+dx+' -'+dy+'h'+w+'v'+h+'l-'+dx+' '+dy+'M'+(x+w)+' '+y+'l'+dx+' -'+dy;
    const p=stroke(front+depth,c,2+i*5,7);
    p.dataset.optVolume='500';p.dataset.optDimension=String(ratio);
   });
   label(110,98,'500 cm³ each',blue,19);
  }else if(scene==='net'){
   const at=31,w=35,h=26;
   for(let i=0;i<4;i++)stroke(rect(at+w*i,47,w,h),blue,2+i*4,4).dataset.optFace='side';
   stroke(rect(at+w,12,w,w),purple,18,5).dataset.optFace='square';
   stroke(rect(at+w,73,w,w),purple,20,5).dataset.optFace='square';
   label(48,66,'xh',blue,16);label(84,34,'x²',purple,23);
  }else{
   const square=scene==='square';
   const outline=stroke(rect(square?77:49,25,square?66:117,66),blue,1,6);
   outline.dataset.optRectangle=square?'square':'unknown';
   label(109,108,square?'10 m':'x',blue,8);
   label(square?162:181,61,square?'10 m':'y',purple,10);
   if(square){
    show(svg('rect',{x:78,y:26,width:64,height:64,fill:blue,'fill-opacity':.14}),11);
    label(109,61,'100 m²',brown,18);
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerOptimizationArt=Object.freeze({draw});
})();
