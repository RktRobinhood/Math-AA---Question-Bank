/* A replayable sample path is shown separately from the exact expected value. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 const payout=face=>face===6?18:face>=4?6:0;
 const means=[];
 let seed=3391,total=0;
 for(let i=1;i<=180;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   total+=payout(1+Math.floor(seed/2**32*6))-5;
   means.push(total/i);
 }
 const pips={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],
  4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-expected-running','stats-expected-weights','stats-expected-die','stats-expected-die-pause','stats-expected-net','stats-expected-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const strokes=[],fades=[];
   const path=(d,c,a,t,id)=>{
     const n=svg('path',{d,class:'exp-scale-axis','data-expected-ink':id});n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
   };
   const show=(n,at)=>{n.setAttribute('opacity','0');image.append(n);fades.push([at,n]);return n;};
   const line=(q,r,c,a,t,id)=>path('M'+q.join(' ')+'L'+r.join(' '),c,a,t,id);
   const name=([x,y],v,c,a,id)=>{
     const n=svg('text',{x,y,'data-expected-label':id});n.style.fill=c;n.textContent=v;
     return show(n,a);
   };
   const dot=([cx,cy],c,a,id)=>show(svg('circle',{cx,cy,r:2.4,fill:c,'data-expected-dot':id}),a);
   if(type==='stats-expected-running'){
     const x=i=>23+i*176/180, y=v=>67-v*3.4;
     line([23,99],[201,99],muted,1,2.4,'trial-axis');line([23,99],[23,19],muted,1,2.4,'net-axis');
     line([23,y(0)],[199,y(0)],accent,3,3,'zero');
     name([13,y(0)+3],'0',accent,4,'zero');name([199,114],'180',muted,10,'trials');
     name([43,14],'Average profit',blue,3,'axis-title');
     name([116,114],'Rolls',muted,10,'rolls');
     path(means.map((v,i)=>(i?'L':'M')+x(i+1)+' '+y(v)).join(''),blue,6,14,'sample-path');
     dot([x(180),y(means.at(-1))],blue,20,'last');
   }else if(type==='stats-expected-die'||type==='stats-expected-die-pause'){
     const groups=[[[6],43,'$18',blue],[[4,5],108,'$6',purple],[[1,2,3],180,'$0',muted]];
     for(const [faces,mid,label,c] of groups){
       faces.forEach((face,i)=>{
         const x=mid+(i-(faces.length-1)/2)*21,y=51,a=2+face*.65;
         path('M'+(x-8)+' '+(y-8)+'h16v16h-16Z',c,a,2,'die-'+face);
         pips[face].forEach(([px,py],j)=>{
           const n=svg('circle',{cx:x+4.4*px,cy:y+4.4*py,r:1.55,fill:c,'data-die-face':face});
           show(n,a+2+j*.065);
         });
       });
       name([mid,87],label,c,9,'payout-'+faces[0]);
     }
   }else{
     const values=type==='stats-expected-weights'?[[0,3],[6,2],[18,1]]:[[-5,3],[1,2],[13,1]];
     const [lo,hi]=type==='stats-expected-weights'?[-2,20]:[-8,16];
     const x=v=>18+(v-lo)*180/(hi-lo);
     line([15,91],[207,91],muted,1,3,'x-axis');
     for(const [[v,f],i] of values.map((pair,i)=>[pair,i])){
       const X=x(v),h=f*20,at=3+i*3,c=[blue,purple,accent][i];
       const outline='M'+(X-5)+' 91v'+(-h)+'h10v'+h;
       path(outline,c,at,4,'net-'+v);
       name([X,107],String(v).replace('-','−'),c,at+3,'value-'+v);
       name([X,86-h],f+'/6',c,at+4,'mass-'+v);
     }
     if(type==='stats-expected-summary'){
       const X=x(0);
       line([X,19],[X,91],muted,14,4,'expected-zero');name([X,13],'Mean 0',muted,17,'expected-zero');
     }
   }
   return seconds=>{
     const t=reduced()||type.endsWith('pause')||type.endsWith('summary')?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerExpectationArt=Object.freeze({draw});
})();
