/* Walks reuse the same drawn rails; the second traverse is visible instead of implied. */
(() => {
 'use strict';
 const types=new Set(['railway-network','network-route-contrast','network-route-quick','network-two-walks','network-triangle-try','network-triangle-reveal']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const pointText=([x,y])=>x+' '+y;
 const path=(...p)=>'M'+p.map(pointText).join('L');
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const box={A:[49,29],B:[171,29],C:[171,94],D:[49,94]},chain={A:[36,63],B:[110,63],C:[184,63]},tri={A:[110,28],B:[52,96],C:[168,96]};
  const shape=(d,c,id,w=1.5)=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none','data-graph-ink':id});
   p.style.stroke=c;p.style.strokeWidth=String(w);image.append(p);return p;
  };
  const clips=[],actions=[];
  const write=(a,len,node)=>clips.push([a,len,trace([node])]);
  const text=(at,value,[x,y],paint)=>{
   const node=svg('text',{x,y,opacity:0});node.textContent=value;node.style.fill=paint;image.append(node);
   actions.push(t=>node.setAttribute('opacity',String(clamp(t-at))));
  };
  const stations=(p,t)=>Object.entries(p).forEach(([name,a],i)=>{
    const dot=svg('circle',{cx:a[0],cy:a[1],r:3.9,fill:muted,opacity:0,'data-graph-node':name});
    image.append(dot);actions.push(s=>dot.setAttribute('opacity',String(clamp((s-t-i*.4)*4))));
    text(t+i*.4,name,[a[0],a[1]+(a[1]>75?15:-10)],muted);
  });
  const base=(p,edges,pace,staticEdges)=>edges.forEach(([a,b],i)=>{
   const line=shape(path(p[a],p[b]),i===2&&p===tri?amber:'#70696880',a+b);
   if(!staticEdges)write(.2+1.6*i*pace,1.3*pace,line);
  });
  const walk=(p,s,c,at,duration,id)=>{
   const steps=s.length-1,progress=shape('',c,id,2.4);
   const dot=svg('circle',{r:3.5,fill:c,opacity:0,'data-graph-walk':id});
   image.append(dot);
   actions.push(t=>{
    const f=clamp((t-at)/duration),pos=f*steps,i=Math.min(Math.floor(pos),steps-1),k=pos-i,a=p[s[i]],b=p[s[i+1]];
    const last=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
    progress.setAttribute('d',path(...s.slice(0,i+1).split('').map(v=>p[v]),last));
    progress.style.opacity=String(t>=at?1:0);
    dot.setAttribute('cx',String(last[0]));dot.setAttribute('cy',String(last[1]));
    dot.setAttribute('opacity',String(t>=at&&t<=at+duration?1:0));
   });
  };
  if(type==='railway-network'){
   for(const [i,d] of ['M49 29Q113 5 171 29','M171 29Q194 62 171 94','M171 94Q113 118 49 94','M49 94Q30 62 49 29','M49 29Q91 75 171 94'].entries()){
    const original=shape(d,'#70696870','map-track-'+i);write(1+i*1.1,2.5,original);
    actions.push(t=>original.style.opacity=String(1-clamp((t-11)/5)));
   }
   for(const [i,ab] of ['AB','BC','CD','DA','AC'].entries())write(11+i*1.4,2,shape(path(box[ab[0]],box[ab[1]]),blue,ab,2));
   stations(box,6);
  }else if(type.startsWith('network-route-')){
   const quick=type.endsWith('quick'),f=quick?.4:1;
   base(box,['AB','BC','CD','DA','AC'],f,false);stations(box,2);
   walk(box,'ABCDAC',blue,10*f,12*f,'Euler');
   walk(box,'ABCDA',amber,25*f,9*f,'Hamilton');
   text(11*f,'Euler',[90,64],blue);text(26*f,'Hamilton',[150,70],amber);
  }else if(type==='network-two-walks'){
   base(chain,['AB','BC'],1,false);stations(chain,3);
   walk(chain,'ABC',purple,12,8,'AC');walk(chain,'BAB',blue,24,7,'BAB');walk(chain,'BCB',amber,32,7,'BCB');
  }else{
   const isTry=type.endsWith('try');
   base(tri,['AB','BC','AC'],1,isTry);stations(tri,isTry?-30:3);
   if(!isTry){
    walk(tri,'ABCA',purple,5,10,'cycle');
    walk(tri,'ABA',blue,23,5,'ABA');
    walk(tri,'ACA',amber,29,5,'ACA');
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [a,len,clip] of clips)clip.draw(clamp((t-a)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerNetworkArt=Object.freeze({draw});
})();
