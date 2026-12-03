(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!type.startsWith('calc-motion-'))return null;
   image.setAttribute('viewBox','0 0 220 119');
   const parts=[],blue='#356c84',ochre='#995c19',purple='#6f5495',muted='#847c73';
   function path(d,c,at,duration=3){
     const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);
     const ink=trace([n]);parts.push(s=>ink.draw(clamp((s-at)/duration)));return n;
   }
   function fade(n,at){image.append(n);parts.push(s=>n.setAttribute('opacity',clamp(s-at)));return n;}
   function label(x,y,t,col,at){
     const n=svg('text',{x,y,'text-anchor':'middle'});n.textContent=t;n.style.fill=col;fade(n,at);
   }
   if(type==='calc-motion-trip'){
     const X=x=>113+5*x;
     path('M17 63H203',muted,1);
     for(const at of [-16,-5,0,11]){
       path('M'+X(at)+' 60v6',muted,2,1);label(X(at),79,String(at).replace('-','−'),muted,3);
     }
     const legs=[[0,11,45,blue,4],[11,-16,34,ochre,9],[-16,-5,23,blue,14]];
     for(const [a,b,y,c,t] of legs){
       const end=X(b),back=Math.sign(b-a)*5;
       path('M'+X(a)+' '+y+'H'+end,c,t,3);
       path('M'+(end-back)+' '+(y-3)+'L'+end+' '+y+'L'+(end-back)+' '+(y+3),c,t+3,1);
     }
     const car=svg('g');car.dataset.motionCar='';
     car.append(svg('path',{d:'M-10 53H-7L-4 49H4L8 53H10V58H-10Z',fill:purple}),svg('circle',{cx:-5,cy:59,r:2.4,fill:muted}),svg('circle',{cx:6,cy:59,r:2.4,fill:muted}));image.append(car);
     parts.push(t=>{
       let x=0;
       for(const [a,b,,,start] of legs)if(t>=start)x=a+(b-a)*clamp((t-start)/3);
       car.setAttribute('transform','translate('+X(x)+' 0)');
     });
     label(110,104,'Net: −5 m     Travelled: 49 m',purple,19);
   }else{
     const linear=type==='calc-motion-linear', limit=linear?6:5,zero=linear?62:68;
     const X=x=>20+x*(180/limit),Y=y=>zero-y*(linear?9:2),f=linear?(t=>4-t):(t=>6*(t-1)*(t-4));
     const stops=linear?[0,4,6]:[0,1,4,5];
     const colors=linear?[blue,ochre]:[blue,ochre,blue];
     function places(a,b){return Array.from({length:42},(_,i)=>a+(b-a)*i/41);}
     for(let i=0;i<stops.length-1;i++){
       const a=stops[i],b=stops[i+1],points=places(a,b);
       const d='M'+X(a)+' '+zero+points.map(x=>'L'+X(x)+' '+Y(f(x))).join('')+'L'+X(b)+' '+zero+'Z';
       const n=svg('path',{d,fill:colors[i],'fill-opacity':'.18'});n.dataset.velocityRegion=String(i);fade(n,8+i*5);
     }
     path('M20 14V97 M16 '+zero+'H206',muted,0);
     path(places(0,limit).map((x,i)=>(i?'L':'M')+X(x)+' '+Y(f(x))).join(''),purple,3,7);
     label(13,16,'v',muted,2);label(208,zero-5,'t',muted,2);
     for(const t of stops){
       path('M'+X(t)+' '+(zero-3)+'v6',muted,4,1);label(X(t),110,String(t),muted,5);
     }
     if(linear){label(X(1.7),54,'+8',blue,14);label(X(5.25),90,'−2',ochre,18);}
     else{label(X(.44),58,'+',blue,14);label(X(2.5),61,'−',ochre,16);label(X(4.55),58,'+',blue,19);}
   }
   return s=>parts.forEach(run=>run(reduced()?100:s));
 }
 window.ExplainerKinematicsArt=Object.freeze({draw});
})();
