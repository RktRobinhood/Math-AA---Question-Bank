/* True paired observations, a shared mean, and residuals parallel to the response axis. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 const u=Math.sqrt(1.25),data=[3.5,4.5,5.5,6.5].map((x,i)=>[x,2*x+3+[u,-u,-u,u][i]]);
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-reverse-opener','stats-reverse-directions','stats-reverse-prediction','stats-reverse-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const p=(x,y)=>[16+(x-2.5)*34,99-(y-8)*6.8];
   const strokes=[],fades=[];
   const line=(Q,R,color,at,duration,id)=>{
     const n=svg('path',{d:'M'+Q.join(' ')+'L'+R.join(' '),class:'exp-scale-axis','data-reverse-ink':id});
     n.style.stroke=color;image.append(n);strokes.push([at,duration,trace([n])]);
   };
   const show=(n,at)=>{image.append(n);fades.push([at,n]);};
   const dot=([cx,cy],color,at,id)=>show(svg('circle',{cx,cy,r:3.1,fill:color,opacity:0,'data-reverse-point':id}),at);
   const name=([x,y],label,color,at)=>{
     const n=svg('text',{x,y,opacity:0});n.style.fill=color;n.textContent=label;show(n,at);
   };
   line(p(2.5,8),p(8,8),muted,1,2.4,'x-axis');
   line(p(2.5,8),p(2.5,20),muted,1,2.4,'y-axis');
   name([200,112],'x',muted,2);name([9,14],'y',muted,2);
   const forward=x=>2*x+3,reverse=y=>.4*y-.2;
   data.forEach(([x,y],i)=>dot(p(x,y),muted,3+i*.8,'sample-'+i));
   line(p(2.5,8),p(8,19),blue,6,6,'y-on-x');
   line(p(reverse(8),8),p(reverse(20),20),purple,13,6,'x-on-y');
   const mean=p(5,13);dot(mean,accent,12,'mean');
   if(type==='stats-reverse-prediction'){
     name([mean[0]-27,mean[1]+13],'(5,13)',accent,13);
     const y18=p(2.5,18),xOnY=p(reverse(18),18),inverse=p(7.5,18);
     line(y18,inverse,accent,22,6,'compare-at-y18');
     name([31,y18[1]-7],'18',accent,23);
     dot(xOnY,purple,28,'prediction');dot(inverse,blue,31,'inverse');
     name([xOnY[0]-5,xOnY[1]-9],'7',purple,29);name([inverse[0]+7,inverse[1]+16],'7.5',blue,32);
   }else{
     const [x,y]=data[2],d=p(x,y),v=p(x,forward(x)),h=p(reverse(y),y);
     line(d,v,blue,10,3,'vertical-residual');
     line(d,h,purple,17,3,'horizontal-residual');
     name([145,111],'y on x',blue,12);name([49,111],'x on y',purple,18);
   }
   return seconds=>{
     const t=reduced()||type==='stats-reverse-summary'?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerReverseRegressionArt=Object.freeze({draw});
})();
