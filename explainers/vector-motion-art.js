/* Positions are orthographic projections of the same parameter equations students solve. */
(() => {
 'use strict';
 const types=new Set(['vector-motion-hook','vector-line-relations','vector-line-example','vector-line-example-quick','vector-motion-try','vector-motion-reveal']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const project=([x,y,z])=>[35+15*x+5*y,104-6*y-17*z];
 const A=t=>[1+2*t,t,2], B=t=>[5,2,t], L=t=>[1+2*t,2-t,t];
 const coords=p=>p.map(x=>+x.toFixed(5)).join(' ');
 const path=(...p)=>'M'+p.map(coords).join('L');
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 126');
  const clips=[],actions=[];
  const shape=(d,c,id,dashed=false)=>{
   const node=svg('path',{d,class:'exp-scale-axis',fill:'none','data-motion-part':id});
   node.style.stroke=c;if(dashed)node.setAttribute('stroke-dasharray','3 3');image.append(node);return node;
  };
  const write=(at,len,node)=>clips.push([at,len,trace([node])]);
  const mark=(id,c,r)=>{const dot=svg('circle',{fill:c,r,opacity:0,'data-motion-point':id});image.append(dot);return dot;};
  const move=(dot,p,alpha=1)=>{dot.setAttribute('cx',String(p[0]));dot.setAttribute('cy',String(p[1]));dot.setAttribute('opacity',String(alpha));};
  const text=(at,value,x,y,paint)=>{
   const node=svg('text',{x,y,opacity:0});node.textContent=value;node.style.fill=paint;image.append(node);
   actions.push(t=>node.setAttribute('opacity',String(clamp(t-at))));
  };
  if(type==='vector-line-relations'){
   const diagram=(i,at,name,paths)=>{
    const l=15+i*68;
    paths.forEach((p,j)=>write(at+j*2,2,shape(path(...p.map(([x,y])=>[x+l,y+25])),j?amber:blue,name+j)));
    text(at+4,name,l+27,96,muted);
   };
   diagram(0,5,'Parallel',[[[1,45],[55,38]],[[1,28],[55,21]]]);
   diagram(1,11,'Intersect',[[[1,45],[55,18]],[[1,18],[55,45]]]);
   // In the sketch the dotted connection shows depth: these endpoints do not coincide.
   diagram(2,17,'Skew',[[[1,45],[55,34]],[[18,12],[43,26]]]);
   shape(path([179,55],[179,70]),'#70696854','depth',true);
  }else if(type.startsWith('vector-line-example')){
   const quick=type.endsWith('quick'),f=quick?.43:1;
   write(1,7*f,shape(path(project(L(-.3)),project(L(3.55))),blue,'line'));
   for(const [t,pos,label] of [[5,0,'A'],[12,3,'λ = 3'],[24,2,'λ = 2']]){
    const [x,y]=project(L(pos)),dot=mark(label,blue,3.8);
    actions.push(s=>move(dot,[x,y],clamp(s-t*f)));
    text(t*f,label,x+1,y+(pos===2?18:-11),blue);
   }
  }else{
   const intro=type==='vector-motion-hook',reveal=type==='vector-motion-reveal',trial=!intro&&!reveal;
   const until=intro?3.5:4;
   if(!trial)write(1,7,shape(path(project(A(0)),project(A(until))),blue,'a-track'));
   else shape(path(project(A(0)),project(A(until))),'#356c8480','a-track',true);
   if(reveal)write(2,6,shape(path(project(B(0)),project(B(4))),amber,'b-track'));
   if(trial)shape(path(project(B(0)),project(B(4))),'#a55c1980','b-track',true);
   const one=mark('A',blue,5.1),two=intro?null:mark('B',amber,4.0),meeting=reveal?mark('meeting',purple,5.6):null;
   let selected=0;
   if(trial)image.addEventListener('explainer-time',e=>{selected=Number(e.detail);move(one,project(A(selected)));move(two,project(B(selected)));});
   actions.push(t=>{
    const time=reveal?2*clamp((t-11)/13):intro?3.5*clamp((t-8)/12):selected;
    move(one,project(A(time)));
    if(two)move(two,project(B(time)));
    if(meeting)move(meeting,project(A(2)),clamp(t-24));
   });
   if(intro){
    text(3,'a',project(A(0))[0]-1,project(A(0))[1]+16,blue);
    text(14,'a + tv',project(A(3.5))[0],project(A(3.5))[1]+18,blue);
   }else if(reveal){text(24,'t = 2 s',project(A(2))[0]+27,project(A(2))[1]-8,purple);}
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [at,len,stroke] of clips)stroke.draw(clamp((t-at)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerVectorMotionArt=Object.freeze({draw});
})();
