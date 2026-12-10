(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['calc-area-opposite','calc-area-between','calc-area-try','calc-area-pause','calc-area-reveal'].includes(type))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const renders=[],ink='#38758d',upper='#427f66',orange='#ef9f51',pink='#c6799c';
  const narrow=type==='calc-area-between',hook=type==='calc-area-opposite',frozen=type==='calc-area-pause',question=type==='calc-area-try'||frozen;
  const zero=narrow?88:82;
  const X=x=>narrow?44+178*x:140+51*x,Y=y=>zero-y*(narrow?58:20);
  const pts=(f,a,b)=>Array.from({length:41},(_,i)=>{const x=a+(b-a)*i/40;return [X(x).toFixed(2),Y(f(x)).toFixed(2)];});
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('');
  const stroke=(d,color,start,duration)=>{
   const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth='2';
   image.append(n);const p=trace([n]);renders.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const shade=(top,bottom,a,b,color,start)=>{
   const n=svg('path',{d:path(pts(top,a,b).concat(pts(bottom,a,b).reverse()))+'Z',fill:color,stroke:'none'});
   image.append(n);renders.push(t=>n.setAttribute('opacity',.44*clamp((t-start)/2)));
  };
  const label=(x,y,text,start,color=ink)=>{
   const n=svg('text',{x:X(x),y,'text-anchor':'middle'});n.textContent=text;n.style.fill=color;n.style.fontSize='12px';
   image.append(n);renders.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const f=narrow?x=>x:hook?x=>x:x=>x*x-1;
  if(narrow)shade(f,x=>x*x,0,1,orange,15);
  else if(hook){shade(()=>0,f,-2,0,pink,12);shade(f,()=>0,0,2,orange,17);}
  else if(!question){shade(f,()=>0,-2,-1,orange,9);shade(()=>0,f,-1,1,pink,13);shade(f,()=>0,1,2,orange,17);}
  stroke('M24 '+zero+'H256M251 '+(zero-4)+'L256 '+zero+'L251 '+(zero+4),'#768898',0,3);
  const ay=X(0);
  stroke('M'+ay+' 119V8M'+(ay-4)+' 13L'+ay+' 8L'+(ay+4)+' 13','#768898',.5,3);
  if(narrow){stroke(path(pts(f,0,1.08)),upper,5,5);stroke(path(pts(x=>x*x,0,1.08)),ink,9,6);label(0,105,'0',18);label(1,105,'1',18);label(.62,37,'y = x',19,upper);label(.64,82,'y = x²',20);}
  else{stroke(path(pts(f,-2.05,2.05)),ink,5,8);
   if(hook){label(-1.35,97,'−',16);label(1.35,70,'+',20,upper);}
   else{[-2,2].forEach(x=>{stroke('M'+X(x)+' '+(zero-4)+'v8','#768898',13,1);label(x,100,String(x).replace('-','−'),15);});
    if(!question){[-1,1].forEach(x=>label(x,100,String(x).replace('-','−'),18));label(-1.66,72,'+',18,upper);label(0,110,'−',19);label(1.66,72,'+',20,upper);}
   }
  }
  return t=>renders.forEach(fn=>fn(reduced()||frozen?100:t));
 }
 window.ExplainerSignedAreaArt=Object.freeze({draw});
})();
