/* True unit-circle reflection and linked sampled trigonometric graphs. */
(() => {
 'use strict';
 const blue='#356c84',amber='#a55c19',muted='#706968',tau=Math.PI*2;
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['trig-symmetry-open','trig-symmetry-pair','trig-symmetry-graphs'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],labels=[];
  const path=(p,c,at,dur,id,dash=false)=>{
   const node=svg('path',{d:p,class:'exp-scale-axis','data-trig-symmetry':id});
   node.style.stroke=c;image.append(node);
   if(dash){node.style.strokeDasharray='2 3';labels.push([at,node]);}
   else clips.push([at,dur,trace([node])]);
  };
  const line=(a,b,c,at,dur,id,dash)=>path('M'+a.join(' ')+'L'+b.join(' '),c,at,dur,id,dash);
  const label=(x,y,val,c,at,id)=>{
   const n=svg('text',{x,y,opacity:0,'data-trig-label':id});n.textContent=val;n.style.fill=c;image.append(n);labels.push([at,n]);
  };
  const dot=(x,y,c,at,id)=>{
   const n=svg('circle',{cx:x,cy:y,r:3.3,fill:c,opacity:0,'data-trig-point':id});image.append(n);labels.push([at,n]);
  };
  if(type==='trig-symmetry-graphs'){
   const xs=x=>43+144*x/Math.PI;
   for(const [name,fn,y,c] of [['sin',Math.sin,33,blue],['cos',Math.cos,90,amber]]){
    const Y=x=>y-19*fn(x);
    line([34,y],[195,y],muted,1,2,name+'-axis');
    line([115,y-26],[115,y+26],muted,4,0,name+'-middle',true);
    const poly=Array.from({length:65},(_,i)=>{const a=Math.PI*i/64;return xs(a).toFixed(2)+' '+Y(a).toFixed(2);});
    path('M'+poly.join('L'),c,4,6,name);
    label(19,y-4,name,c,5,name);
    const left=Math.PI/6,right=Math.PI-left;
    line([xs(left),Y(left)],[xs(right),Y(right)],c,12,4,name+'-relation',true);
    dot(xs(left),Y(left),c,12,name+'-left');dot(xs(right),Y(right),c,16,name+'-right');
   }
   label(115,121,'π/2',muted,16,'middle');
  }else{
   const O=[109,65],r=45,theta=Math.PI/6;
   const C=a=>[O[0]+r*Math.cos(a),O[1]-r*Math.sin(a)];
   const [P,Q]=[C(theta),C(Math.PI-theta)];
   line([55,65],[164,65],muted,0,2,'horizontal');
   line([109,12],[109,115],muted,0,2,'mirror');
   const polygon=Array.from({length:97},(_,i)=>C(i*tau/96).map(x=>x.toFixed(2)).join(' '));
   path('M'+polygon.join('L'),muted,1,4,'circle');
   line(O,P,blue,4,3,'original-radius');
   dot(...P,blue,7,'original');
   line(P,Q,muted,8,2,'height',true);
   line(O,Q,amber,9,3,'reflected-radius');
   dot(...Q,amber,12,'reflected');
   line(P,[P[0],O[1]],blue,11,2,'original-height',true);
   line(Q,[Q[0],O[1]],amber,11,2,'reflected-height',true);
   label(P[0]+17,P[1]-5,'θ',blue,7,'theta');
   label(Q[0]-24,Q[1]-5,'π − θ',amber,12,'supplement');
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   clips.forEach(([at,duration,pen])=>pen.draw(clamp((t-at)/duration)));
   labels.forEach(([at,node])=>node.setAttribute('opacity',String(clamp(t-at))));
  };
 }
 window.ExplainerTrigSymmetryArt=Object.freeze({draw});
})();
