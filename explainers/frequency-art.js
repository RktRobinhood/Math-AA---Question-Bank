/* One grouped data model supplies bar heights, running totals and estimates. */
(() => {
 'use strict';
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const bins=[{lo:0,hi:10,f:4},{lo:10,hi:20,f:8},{lo:20,hi:30,f:8}];
 const points=[[0,0]];
 for(const b of bins)points.push([b.hi,points.at(-1)[1]+b.f]);
 const q=(n)=>{
  const i=points.findIndex(p=>p[1]>=n);
  const a=points[i-1],b=points[i];
  return a[0]+(b[0]-a[0])*(n-a[1])/(b[1]-a[1]);
 };
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['stats-frequency-overview','stats-frequency-build','stats-frequency-median','stats-frequency-try','stats-frequency-pause','stats-frequency-box'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],marks=[];
  const path=(d,c,at,duration,id)=>{
   const p=svg('path',{d,class:'exp-scale-axis','data-frequency-ink':id});
   p.style.stroke=c;image.append(p);clips.push([at,duration,trace([p])]);
  };
  const line=(a,b,c,at,dur,id)=>path('M'+a.join(' ')+'L'+b.join(' '),c,at,dur,id);
  const text=(x,y,val,c,at,id)=>{
   const n=svg('text',{x,y,opacity:0,'data-frequency-label':id});
   n.style.fill=c;n.textContent=val;image.append(n);marks.push([at,n]);
  };
  const histogram=(x0,y,width,height,at,id)=>{
   const x=n=>x0+n*width/30,Y=n=>y-n*height/8;
   line([x0,y],[x(30),y],muted,at,2,id+'-axis');
   bins.forEach(({lo,hi,f},i)=>{
    const start=at+1+i*2,r=svg('rect',{x:x(lo),y:Y(f),width:x(hi)-x(lo),height:y-Y(f),fill:blue,'fill-opacity':.25,'data-frequency-bin':i,'data-frequency-count':f,opacity:0});
    image.append(r);marks.push([start+1.5,r]);
    path('M'+x(lo)+' '+y+'V'+Y(f)+'H'+x(hi)+'V'+y,blue,start,2,id+'-bar-'+i);
   });
  };
  const cumulative=(x0,y,w,h,at,labels,inMedian=false)=>{
   const x=n=>x0+w*n/30,Y=n=>y-h*n/20;
   line([x0,y],[x(30)+2,y],muted,at,2,'cf-x');
   line([x0,y],[x0,Y(20)-3],muted,at,2,'cf-y');
   points.forEach(([u,v],i)=>{
    if(i)line([x(points[i-1][0]),Y(points[i-1][1])],[x(u),Y(v)],purple,at+i*2+1,2.1,'cf-'+u);
    const dot=svg('circle',{cx:x(u),cy:Y(v),r:2.5,fill:purple,opacity:0,'data-frequency-cf':v,'data-upper-bound':u});
    image.append(dot);marks.push([at+3+i*2,dot]);
    if(labels){text(x(u),y+13,String(u),muted,at+3+i*2,'score-'+u);if(i)text(x0-10,Y(v)+3,String(v),muted,at+3+i*2,'score-cf-'+u);}
   });
   if(inMedian){
    line([x(0),Y(10)],[x(q(10)),Y(10)],amber,16,5.5,'median-guide-across');
    line([x(q(10)),Y(10)],[x(q(10)),y],amber,22,5,'median-guide-down');
    text(x0-10,Y(10)+3,'10',amber,16,'median-cf');
    text(x(q(10))+4,y-7,'17.5',amber,27,'median');
   }
  };
  const box=(x0,y,w,h,at,labels)=>{
   const x=n=>x0+w*n/30,lo=x(q(5)),mid=x(q(10)),hi=x(q(15));
   path('M'+lo+' '+y+'H'+hi+'V'+(y+h)+'H'+lo+'Z',blue,at,6,'box');
   line([mid,y],[mid,y+h],purple,at+5,3,'box-median');
   if(labels){
    text(lo-7,y+h+16,'11.25',blue,at+6,'q1');
    text(mid,y-8,'17.5',purple,at+8,'median');
    text(hi+7,y+h+16,'23.75',blue,at+6,'q3');
    text(111,107,'Endpoints unknown',muted,at+9,'no-whiskers');
   }
  };
  if(type==='stats-frequency-overview'){
   histogram(9,83,56,37,2,'preview-hist');
   cumulative(83,83,52,43,3,false);
   box(148,55,64,23,4,false);
   text(35,108,'Histogram',blue,9,'hist-name');text(108,108,'Cumulative',purple,10,'cf-name');text(183,108,'Boxplot',blue,11,'box-name');
  }else if(type==='stats-frequency-build'){
   histogram(32,90,153,67,3,'hist');
   for(const [i,n] of [0,10,20,30].entries())text(32+n*153/30,106,String(n),muted,4+i,'bin-boundary-'+n);
   text(18,19,'8',blue,10,'frequency-8');text(18,57,'4',blue,10,'frequency-4');
  }else if(type==='stats-frequency-box')box(20,36,173,35,13,true);
  else cumulative(31,94,163,75,1,true,type==='stats-frequency-median');
  return seconds=>{
   const t=reduced()||type==='stats-frequency-pause'?100:seconds;
   clips.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   marks.forEach(([at,node])=>node.setAttribute('opacity',String(clamp(t-at))));
  };
 }
 window.ExplainerFrequencyArt=Object.freeze({draw});
})();
