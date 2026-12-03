(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['trap-lake','trap-worked','trap-reveal','trap-curvature'].includes(type))return null;
  image.setAttribute('viewBox','0 0 280 138');
  const renders=[],blue='#36778f',green='#39795f',chord='#945424',axis='#728294';
  const poly=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const circle=(x,y,start)=>{
   const n=svg('circle',{cx:x,cy:y,r:2.5,fill:blue});image.append(n);renders.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const path=(d,color,start,duration,width=1.8)=>{
   const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=width;image.append(n);
   const p=trace([n]);renders.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const fill=(ps,start,color)=>{
   const n=svg('path',{d:poly(ps)+'Z',fill:color,stroke:'none'});image.append(n);renders.push(t=>n.setAttribute('opacity',.35*clamp((t-start)/1.6)));
  };
  const label=(x,y,s,start,color=blue)=>{
   const n=svg('text',{x,y,'text-anchor':'middle'});n.style.fill=color;n.style.fontSize='12px';n.textContent=s;
   image.append(n);renders.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const run=(a,b,f)=>Array.from({length:35},(_,i)=>{const x=a+(b-a)*i/34;return [x,f(x)];});
  if(type==='trap-curvature'){
   const f=x=>72-46*((x-28)/87)**2,g=x=>72-46*(1-((x-243)/87)**2);
   for(const [x0,x1,fn,word,k] of [[22,118,f,'Too high',0],[163,259,g,'Too low',8]]){
    const c=run(x0,x1,fn),A=c[0],B=c.at(-1);
    fill(c,k+6,'#efaa56');path('M'+x0+' 90H'+x1,axis,0,2);
    path(poly(c),blue,k+2,4,2.1);path(poly([A,B]),chord,k+6,3);
    label((x0+x1)/2,112,word,k+11,chord);
   }
  }else{
   const lake=type==='trap-lake',worked=type==='trap-worked',zero=111,x0=27,x1=250;
   const f=worked?x=>zero-26*Math.sqrt(1+(1+2*(x-x0)/(x1-x0))**2):x=>54-15*Math.sin((x-x0)*.021)-8*Math.cos((x-x0)*.047)-3*Math.sin((x-x0)*.08);
   const n=lake||worked?4:3;
   const xs=Array.from({length:n+1},(_,i)=>x0+(x1-x0)*i/n);
   const heights=[2,5,9,8],y=xs.map((x,i)=>lake||worked?f(x):zero-8*heights[i]);
   const tops=xs.map((x,i)=>[x,y[i]]);
   for(let i=0;i<n;i++)fill([[xs[i],zero],tops[i],tops[i+1],[xs[i+1],zero]],12+2.35*i,i%2===0?'#64b4bc':'#efaa56');
   if(worked||lake)path(poly(run(x0,x1,f)),blue,2,6,2.2);
   path('M17 '+zero+'H262',axis,0,2);
   xs.forEach((x,i)=>{
    const start=7+1.6*i;
    path('M'+x+' '+zero+'V'+y[i],axis,start,2);
    circle(x,y[i],start+1.8);
    if(worked||!lake){
     const xname=worked?['1','1.5','2','2.5','3'][i]:String(i*2);
     label(x,128,xname,start+2);
     if(!worked)label(x,y[i]-6,String(heights[i]),start+2);
    }
    if(i>0)path(poly([tops[i-1],tops[i]]),green,11+2.35*(i-1),2.3,1.8);
   });
   if(!lake&&!worked)[7,14,17].forEach((value,i)=>label((xs[i]+xs[i+1])/2,98,String(value),18+i,green));
  }
  return t=>renders.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerTrapezoidArt=Object.freeze({draw});
})();
