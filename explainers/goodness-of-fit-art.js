(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['die','spinner','pause','compare'].some(key=>type==='stats-gof-'+key))return null;
  const die=type==='stats-gof-die', showExpected=die||type.endsWith('compare'), short=type.endsWith('pause');
  image.setAttribute('viewBox',short?'0 12 220 98':'0 0 220 124');
  const data=die?[8,12,9,11,10,10]:[32,18,16,14], expected=die?10:20, scale=die?5:1.75;
  const stroke=svg('path',{d:'M23 18L23 94L208 94',class:'exp-scale-axis','data-gof-axis':'count'});
  image.append(stroke);
  const traced=trace([stroke]), fades=[],bars=[];
  const show=(el,t)=>{image.append(el);fades.push([t,el]);};
  const text=(x,y,s,color,t)=>{
   const el=svg('text',{x,y,opacity:0});el.textContent=s;el.style.fill=color;show(el,t);
  };
  if(showExpected){
   const y=94-expected*scale;
   show(svg('path',{d:'M23 '+y+'L208 '+y,fill:'none',stroke:'#9d661c','stroke-dasharray':'4 3',opacity:0,'data-gof-expected':expected}),5);
   text(181,15,'Expected '+expected,'#8c531e',6);
  }
  const cols=die?['#356c84']:['#a04968','#2c688b','#2d735b','#915c16'];
  data.forEach((v,i)=>{
   const gap=177/data.length,x=27+i*gap+gap/2,y=94-v*scale;
   const fill=cols[i%cols.length],r=svg('rect',{x:x-10,y:94,width:20,height:0,rx:2,fill,'data-gof-count':v});
   image.append(r);bars.push([r,v,4+i*1.35]);
   text(x,y-3,String(v),fill,7+i*1.35);
   text(x,108,die?String(i+1):['R','B','G','Y'][i],fill,4);
  });
  return seconds=>{
   const t=reduced()||short||type.endsWith('compare')&&seconds>27?100:seconds;
   traced.draw(clamp((t-1)/2));
   bars.forEach(([n,v,a])=>{const h=v*scale*clamp((t-a)/2.5);n.setAttribute('height',h);n.setAttribute('y',94-h);});
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerGoodnessOfFitArt=Object.freeze({draw});
})();
