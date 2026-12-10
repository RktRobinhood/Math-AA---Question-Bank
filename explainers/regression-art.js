/* One coordinate transform per subplot keeps the points and guides aligned. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-regression-opener','stats-regression-residual','stats-regression-mean','stats-regression-slope','stats-regression-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const strokes=[],fades=[];
   const line=(q,r,c,at,duration,id='',dashed=false)=>{
     const p=svg('path',{d:'M'+q.join(' ')+'L'+r.join(' '),class:'exp-scale-axis','data-regression-ink':id});
     p.style.stroke=c;image.append(p);
     if(dashed){
       p.style.strokeDasharray='4 3';p.setAttribute('opacity','0');fades.push([at,p]);
     }else strokes.push([at,duration,trace([p])]);
   };
   const show=(node,at)=>{image.append(node);fades.push([at,node]);return node;};
   const dot=(q,c,at,id)=>show(svg('circle',{cx:q[0],cy:q[1],r:3.1,fill:c,opacity:0,'data-regression-point':id}),at);
   const name=(q,label,c,at)=>{
     const p=svg('text',{x:q[0],y:q[1],opacity:0});p.style.fill=c;p.textContent=label;show(p,at);
   };
   function axes(origin,w,h,x0,x1,y0,y1,at){
     const x=v=>origin[0]+w*(v-x0)/(x1-x0),y=v=>origin[1]-h*(v-y0)/(y1-y0);
     line(origin,[origin[0]+w,origin[1]],muted,at,2,'x-axis');
     line(origin,[origin[0],origin[1]-h],muted,at,2,'y-axis');
     return (u,v)=>[x(u),y(v)];
   }
   if(type==='stats-regression-opener'){
     const x=[1,2,3,4,5],cloud=[[1,2,3.8,3.3,4.7],[5,4,4.2,2,1.4],[2,4.7,3,1.1,3.4]];
     ['Positive','Negative','Weak'].forEach((label,i)=>{
       const left=8+i*73, at=1+i*3;
       const t=axes([left,84],59,52,0,6,0,6,at);
       x.forEach((v,j)=>dot(t(v,cloud[i][j]),[blue,purple,accent][i],at+2+j*.55,'opener-'+i+'-'+j));
       name([left+30,106],label,muted,at+5.1);
     });
   }else if(type==='stats-regression-residual'||type==='stats-regression-summary'){
     const t=axes([20,96],176,76,0,5.25,1,10.5,1),y=x=>1.6*x+2;
     [[1,3],[2,7],[3,5],[4,9]].forEach(([x,v],i)=>dot(t(x,v),blue,4+1.7*i,'sample-'+i));
     line(t(1,y(1)),t(4,y(4)),purple,9,6,'fitted');
     line(t(4,y(4)),t(5.1,y(5.1)),muted,27,1,'extrapolation',true);
     const mean=t(2.5,6);dot(mean,accent,16,'mean');name([mean[0]-7,mean[1]+20],'Mean point',accent,18);
     line(t(3,y(3)),t(3,5),accent,20,3,'vertical-residual');
     name([158,69],'Residual',accent,22);
     name([191,112],'x',muted,4);name([13,15],'y',muted,4);
   }else if(type==='stats-regression-mean'){
     const t=axes([20,95],176,76,12,20,39,61,1),y=x=>2.4*x+11.5;
     line(t(12,y(12)),t(20,y(20)),purple,5,6,'prediction-line');
     for(const [x,a,color,label] of [[15,14,accent,'47.5'],[18,23,blue,'54.7']]){
       const p=t(x,y(x)),foot=t(x,39);
       line(p,foot,color,a,1,'guide-'+x,true);dot(p,color,a+1,'at-x-'+x);name([p[0],p[1]-9],label,color,a+2);
       name([foot[0],110],String(x),muted,a+1);
     }
   }else{
     const t=axes([26,91],167,70,8,12,27,37,2),y=x=>50-1.8*x;
     line(t(8,y(8)),t(12,y(12)),purple,5,6,'negative-fit');
     const a=t(10,32),b=t(11,32),c=t(11,30.2);
     dot(a,blue,11,'base');dot(c,accent,19,'next');
     line(a,b,blue,13,4,'step-x');line(b,c,accent,19,4,'step-y');
     name([(a[0]+b[0])/2,a[1]-9],'+1 h',blue,16);
     name([c[0]+25,c[1]+4],'−1.8 bpm',accent,22);
   }
   return seconds=>{
     const t=reduced()||type==='stats-regression-summary'?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerRegressionArt=Object.freeze({draw});
})();
