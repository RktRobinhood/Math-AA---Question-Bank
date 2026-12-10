/* Exact principal-angle plots, unit-circle projections, and separate secant branches. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['g09-notation','g09-principal','g09-tangent','g09-secant'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 104');
  const tau=Math.PI*2,blue='#356c84',amber='#a55c19',cues=[];
  const n=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const xy=(x,y)=>x.toFixed(3)+' '+y.toFixed(3);
  const ink=(d,color=blue,attrs={})=>{
   const path=n('path',{d,class:'exp-scale-axis',fill:'none',...attrs});path.style.stroke=color;return path;
  };
  const line=(x,y,u,v,color,attrs)=>ink('M'+xy(x,y)+'L'+xy(u,v),color,attrs);
  const axes=(x0,x1,y0,y1,ox,oy)=>[line(x0,oy,x1,oy),line(ox,y0,ox,y1)];
  const dot=(x,y,r=2,color=amber,attrs={})=>ink('M'+xy(x+r,y)+`a${r} ${r} 0 1 1 ${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0`,color,attrs);
  const arrow=(x,y,u,v,color)=>{
   const L=Math.hypot(u-x,v-y),a=(u-x)/L,b=(v-y)/L;
   return [line(x,y,u,v,color),ink('M'+xy(u-5*a+2.5*b,v-5*b-2.5*a)+'L'+xy(u,v)+'L'+xy(u-5*a-2.5*b,v-5*b+2.5*a),color)];
  };
  const dashed=(x,y,u,v,count,color,attrs={})=>Array.from({length:count},(_,i)=>{
   const a=i/(count-.45),b=(i+.55)/(count-.45);
   return line(x+(u-x)*a,y+(v-y)*a,x+(u-x)*b,y+(v-y)*b,color,attrs);
  });
  const cue=(t,d,paths)=>cues.push([t,d,trace(paths)]);
  const labels=[];
  const text=(x,y,s,at)=>{
   const a=n('text',{x,y,'text-anchor':'middle',fill:'currentColor','font-size':'10','font-weight':'600'});
   a.textContent=s;labels.push([at,a]);return a;
  };
  const circle=(x,y,r,color)=>dot(x,y,r,color);
  if(type==='g09-notation'){
   cue(1,5,arrow(30,27,77,27,blue));cue(6,4,arrow(109,27,171,27,amber));
   cue(10,8,arrow(146,72,48,72,blue));
   text(17,30,'x',1);text(93,30,'cos x',5);text(192,30,'1/cos x',9);
   text(164,75,'cos x',10);text(35,75,'x',17);
   text(125,17,'reciprocal',7);text(99,62,'inverse',12);
  }else if(type==='g09-principal'){
   const plots=[['arcsin',10,Math.asin,-1,1,-Math.PI/2,Math.PI/2,'[−π/2, π/2]'],
    ['arccos',81,Math.acos,-1,1,0,Math.PI,'[0, π]'],
    ['arctan',152,Math.atan,-4.5,4.5,-Math.PI/2,Math.PI/2,'(−π/2, π/2)']];
   plots.forEach(([name,l,f,a,b,lo,hi,label],i)=>{
    const X=x=>l+51*(x-a)/(b-a),Y=y=>68-41*(y-lo)/(hi-lo),t=5+i*7;
    cue(t,3,axes(l-3,l+54,22,73,X(0),Y(0)));
    cue(t+3,4,[ink('M'+Array.from({length:61},(_,j)=>{const x=a+(b-a)*j/60;return xy(X(x),Y(f(x)));}).join('L'),amber,{'data-principal':name})]);
    if(i===2)cue(t+7,3,[...dashed(l,27,l+51,27,6),...dashed(l,68,l+51,68,6)]);
    text(l+25.5,14,name,t+3);text(l+25.5,88,label,t+6);
   });
  }else if(type==='g09-tangent'){
   const cx=109,cy=65,r=42;
   const P=t=>[cx+r*Math.cos(t),cy-r*Math.sin(t)];
   const [ax,ay]=P(Math.PI/4),[bx,by]=P(Math.PI-Math.atan(.5));
   cue(4,6,axes(52,166,19,77,cx,cy));
   cue(10,9,[ink('M'+xy(cx+r,cy)+`a${r} ${r} 0 0 0 ${-2*r} 0`)]);
   cue(24,7,[...dashed(cx,cy,cx,cy-r,5,amber),dot(cx,cy-r,2.4,amber,{'data-tangent-excluded':'pi/2'})]);
   cue(31,11,[line(cx,cy,ax,ay,amber),dot(ax,ay),line(cx,cy,bx,by,amber),dot(bx,by)]);
   text(cx,17,'π/2',29);
  }else{
   const cx=48,cy=52,r=31;
   const L=100,R=213,T=13,B=86,lo=-4,hi=4.5;
   const X=x=>L+(R-L)*x/tau,Y=y=>B-(B-T)*(y-lo)/(hi-lo);
   const p=(x,y)=>xy(X(x),Y(y));
   const poles=[Math.PI/2,3*Math.PI/2],roots=[Math.PI/3,5*Math.PI/3];
   cue(1,4,axes(10,86,14,90,cx,cy));
   cue(5,5,[circle(cx,cy,r)]);
   cue(10,5,dashed(cx+r/2,cy-r,cx+r/2,cy+r,7,amber));
   cue(15,6,roots.flatMap((t,i)=>{
    const x=cx+r*Math.cos(t),y=cy-r*Math.sin(t);
    return [line(cx,cy,x,y,amber),dot(x,y,2,amber,{'data-circle-angle':String(i+1)})];
   }));
   cue(20,4,axes(L,R,T,B,L,Y(0)));
   cue(24,5,poles.flatMap(t=>dashed(X(t),T,X(t),B,9,amber,{'data-secant-pole':String(t)})));
   // Each path stays strictly inside its branch. Endpoints are clipped in math space,
   // not connected across the two undefined angles.
   const above=Math.acos(1/hi),below=Math.acos(1/lo);
   const branch=(a,b,i)=>ink('M'+Array.from({length:71},(_,j)=>{
    const x=a+(b-a)*j/70;return p(x,1/Math.cos(x));
   }).join('L'),blue,{'data-secant-branch':String(i)});
   cue(27,8,[branch(0,above,0),branch(below,tau-below,1),branch(tau-above,tau,2)]);
   cue(33,5,[line(L,Y(2),R,Y(2),amber),...roots.map(t=>dot(X(t),Y(2),2,amber,{'data-secant-hit':String(t)}))]);
   text(X(Math.PI/2),99,'π/2',28);text(X(3*Math.PI/2),99,'3π/2',28);
  }
  return t=>{
   const skip=reduced(),time=type==='g09-notation'?t*1.35:t;
   cues.forEach(([at,d,pen])=>pen.draw(skip?1:clamp((time-at)/d)));
   labels.forEach(([at,a])=>a.setAttribute('opacity',String(skip?1:clamp(time-at))));
  };
 }
 window.ExplainerReciprocalTrigArt=Object.freeze({draw});
})();
