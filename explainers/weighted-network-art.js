/* True edges, weights, and algorithm order drive both diagrams and ink timing. */
(() => {
 'use strict';
 const types=new Set(['weighted-network-hook','weighted-network-compare','weighted-network-postman-try','weighted-network-postman-reveal','weighted-network-recap']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const mst={AB:2,AC:4,BC:1,BD:5,CD:3},postman={AB:13,BC:12,CD:15,AD:13,BD:11};
 const path=(...p)=>'M'+p.map(a=>a.join(' ')).join('L');
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],actions=[];
  const shape=(d,c,id,w=1.5)=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none','data-weighted-ink':id});p.style.stroke=c;p.style.strokeWidth=String(w);image.append(p);return p;
  };
  const write=(a,len,node)=>clips.push([a,len,trace([node])]);
  const label=(at,value,[x,y],paint,id)=>{
   const n=svg('text',{x,y,opacity:0});n.textContent=value;n.style.fill=paint;
   if(id)n.setAttribute('data-weighted-label',id);image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
  };
  const vertex=(at,labelText,[x,y],paint)=>{
   const n=svg('circle',{cx:x,cy:y,r:3.3,fill:paint,opacity:0});image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
   label(at,labelText,[x,y+(y>75?13:-9)],paint);
  };
  const diagram=(p,weights,at,offsets,id='')=>{
   for(const [i,[edge,weight]] of Object.entries(weights).entries()){
    const [a,b]=edge.split('').map(k=>p[k]),[dx,dy]=offsets[edge]??[0,-5];
    const e=shape(path(a,b),'#70696881',id+edge);
    e.setAttribute('data-weight',String(weight));write(at+i*.75,1.3,e);
    label(at+i*.75+1.3,String(weight),[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],muted,id+edge);
   }
   for(const [name,xy] of Object.entries(p))vertex(at,name,xy,muted);
  };
  const traceEdges=(p,sequence,c,at,dur,id)=>{
   sequence.forEach((edge,i)=>{
    const n=shape(path(...edge.split('').map(k=>p[k])),c,id+edge,2.7);
    n.setAttribute('data-selection-order',String(i+1));
    write(at+i*dur,dur*.84,n);
   });
  };
  if(type==='weighted-network-compare'||type==='weighted-network-hook'||type==='weighted-network-recap'){
   const intro=type==='weighted-network-hook',recap=type==='weighted-network-recap',fast=recap?.46:1;
   const mini=(x)=>({A:[x+8,43],B:[x+37,73],C:[x+76,43],D:[x+84,96]});
   const left=mini(11),right=mini(116),offset={AB:[-8,3],AC:[0,-6],BC:[7,3],BD:[0,12],CD:[9,-1]};
   diagram(left,mst,.25,offset,'left-');diagram(right,mst,1,offset,'right-');
   label(2,intro||recap?'Connect':'Kruskal',[61,17],blue);
   label(3,intro||recap?'Cover':'Prim from A',[165,17],amber);
   traceEdges(left,['BC','AB','CD'],blue,7*fast,4.2*fast,'Kruskal-');
   if(intro||recap)traceEdges(right,['AB','BC','CB','BD','DC','CA'],amber,8*fast,2.4*fast,'Road-');
   else{
    traceEdges(right,['AB','BC','CD'],amber,16*fast,3.8*fast,'Prim-');
    const [x,y]=[(left.A[0]+left.C[0])/2,(left.A[1]+left.C[1])/2];
    write(19*fast,2*fast,shape(path([x-3,y-3],[x+3,y+3])+path([x+3,y-3],[x-3,y+3]),purple,'cycle-AC',2));
   }
  }else{
   const p={A:[51,33],B:[167,33],C:[167,90],D:[51,90]},offset={AB:[0,-6],BC:[13,0],CD:[0,12],AD:[-13,0],BD:[-8,-10]};
   diagram(p,postman,1,offset,'postman-');
   if(type==='weighted-network-postman-reveal'){
    const [a,b]=[p.B,p.D],p2=[[a[0]-3,a[1]+4],[b[0]+3,b[1]+4]];
    write(10,9,shape('M'+p2[0].join(' ')+'Q111 86 '+p2[1].join(' '),purple,'duplicate-BD',2.4));
    label(19,'+11',[131,81],purple,'duplicate-cost');
    label(21,'4',[181,34],purple,'degree-B');
    label(21,'4',[36,91],purple,'degree-D');
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [a,len,clip] of clips)clip.draw(clamp((t-a)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerWeightedNetworkArt=Object.freeze({draw});
})();
