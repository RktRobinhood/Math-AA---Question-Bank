/* Vector figures share the same lengths and angles as the worked board. */
(() => {
 'use strict';
 const blue='#356c84',amber='#a55c19',quiet='#706d75';
 const types=new Set(['vector-wind','vector-components','vector-angle','vector-perpendicular','vector-recap']);
 const coords=([x,y])=>x.toFixed(5)+' '+y.toFixed(5);
 const path=(...p)=>'M'+p.map(coords).join('L');
 const endpoint=([x,y],r,t)=>[x+r*Math.cos(t),y-r*Math.sin(t)];
 const angle=Math.acos(3/(5*Math.sqrt(5)));
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 126');
  const clips=[],actions=[];
  const shape=(d,c,marker)=>{
    const node=svg('path',{d,class:'exp-scale-axis',fill:'none'});
    node.style.stroke=c; if(marker) node.setAttribute('data-vector',marker);image.append(node);return node;
  };
  const labels=(at,text,[x,y],color)=>{
   const n=svg('text',{x,y,opacity:0});n.textContent=text;n.style.fill=color;image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
  };
  const pen=(at,duration,node)=>clips.push([at,duration,trace([node])]);
  const arrow=(a,b,c,at,duration,name)=>{
   const t=Math.atan2(a[1]-b[1],b[0]-a[0]);
   pen(at,duration,shape(path(a,b),c,name));
   pen(at+duration,.55,shape(path(endpoint(b,8,t+2.55),b,endpoint(b,8,t-2.55)),c,name+'-head'));
  };
  if(type==='vector-wind'||type==='vector-components'){
   const O=[35,100],B=[161,37],C=[161,100];
   for(let x=14;x<=203;x+=21)shape(path([x,14],[x,110]),'#356c8432');
   for(let y=16;y<=100;y+=21)shape(path([14,y],[203,y]),'#356c8432');
   if(type==='vector-wind'){
    arrow(O,[128,100],quiet,2,4,'same-speed-east');
    arrow(O,[35,7],blue,7,4,'same-speed-north');
    arrow(O,B,amber,13,6,'displacement');
    const dot=svg('circle',{fill:amber,r:3.3,opacity:0});image.append(dot);
    actions.push(t=>{
     const f=clamp((t-13)/6);
     dot.setAttribute('cx',String(O[0]+(B[0]-O[0])*f));dot.setAttribute('cy',String(O[1]+(B[1]-O[1])*f));
     dot.setAttribute('opacity',String(clamp((t-13)*4)));
    });
   }else{
    arrow(O,C,quiet,1,4,'horizontal-component');
    arrow(C,B,quiet,5.6,4,'vertical-component');
    arrow(O,B,blue,10.2,5,'resultant');
    labels(15.8,'A',[25,108],quiet);labels(15.8,'B',[173,32],blue);
   }
  }else if(type==='vector-angle'||type==='vector-perpendicular'){
   const isRight=type==='vector-perpendicular',O=[58,98],phi=isRight?Math.PI/2:angle;
   const scale=isRight?38/Math.sqrt(13):22;
   const u=endpoint(O,scale*(isRight?Math.sqrt(13):5),0);
   const v=endpoint(O,scale*(isRight?Math.sqrt(53):Math.sqrt(5)),phi);
   arrow(O,u,blue,2,6,'u');arrow(O,v,amber,9,7,'v');
   labels(9,'u',[u[0]+11,u[1]+2],blue);labels(17,'v',[v[0]+13,v[1]-3],amber);
   if(isRight){
    const R=14;
    pen(23,5,shape(path([O[0]+R,O[1]],[O[0]+R,O[1]-R],[O[0],O[1]-R]),quiet,'right-angle'));
   }else{
    const R=29, start=endpoint(O,R,0), finish=endpoint(O,R,phi);
    pen(28,5,shape('M'+coords(start)+'A29 29 0 0 0 '+coords(finish),quiet,'angle'));
    labels(34,'θ',endpoint(O,41,phi/2),quiet);
   }
  }else{
   const O=[40,91],B=[120,31],V=[108,91];
   arrow(O,V,blue,0,2,'length');
   arrow(O,B,amber,3,3,'direction');
   const arcEnd=endpoint(O,26,Math.atan2(O[1]-B[1],B[0]-O[0]));
   pen(7,3,shape('M66 91A26 26 0 0 0 '+coords(arcEnd),quiet,'alignment'));
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [at,len,clip] of clips)clip.draw(clamp((t-at)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerVectorArt=Object.freeze({draw});
})();
