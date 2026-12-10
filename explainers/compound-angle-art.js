/* Each radius, arc and horizontal projection is computed from its real angle. */
(() => {
 'use strict';
 const types=new Set(['compound-angle-add','compound-angle-quadrant','compound-angle-subtract','compound-angle-recap']);
 const blue='#356c84',amber='#a55c19',quiet='#776e69';
 const XY=p=>p.map(x=>+x.toFixed(5)).join(' ');
 const path=(...p)=>'M'+p.map(XY).join('L');
 const radians=d=>d*Math.PI/180;
 const on=([x,y],r,degrees)=>[x+r*Math.cos(radians(degrees)),y-r*Math.sin(radians(degrees))];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const strokes=[],actions=[];
  const ink=(d,color,attrs={})=>{
   const node=svg('path',{d,class:'exp-scale-axis',fill:'none',...attrs});
   node.style.stroke=color;image.append(node);return node;
  };
  const write=(at,length,...nodes)=>strokes.push([at,length,trace(nodes)]);
  const line=(p,q,color,attrs)=>ink(path(p,q),color,attrs);
  const arc=(o,r,a,b,color,attrs)=>{
   const p=on(o,r,a),q=on(o,r,b);
   return ink('M'+XY(p)+'A'+r+' '+r+' 0 0 '+(b<a?1:0)+' '+XY(q),color,attrs);
  };
  function label(at,length,text,x,y,color){
   const host=svg('g',{'aria-hidden':'true'}),plans=[];image.append(host);
   [...text].forEach((ch,i)=>{
    if(ch==='°'){
     const cx=x+i*6+2, cy=y+3;
     const shape=svg('path',{d:'M'+(cx+1.4)+' '+cy+'a1.4 1.4 0 1 1-2.8 0a1.4 1.4 0 1 1 2.8 0',fill:'none'});
     shape.style.stroke=color;shape.style.strokeWidth='1';host.append(shape);plans.push(trace([shape]));return;
    }
    const target=svg('g',{});host.append(target);
    const plan=window.ExplainerPenStrokes?.mount(target,ch);
    if(!plan)return;
    const letter=target.firstChild;letter.removeAttribute('class');
    for(const [key,value] of Object.entries({x:x+i*6,y,width:6,height:11}))letter.setAttribute(key,String(value));
    letter.style.width='6px';letter.style.height='11px';
    for(const p of letter.querySelectorAll('path'))Object.assign(p.style,{fill:'none',stroke:color,strokeWidth:'1.8',strokeLinecap:'round'});
    plans.push(plan);
   });
   actions.push(t=>plans.forEach((plan,i)=>plan.draw(clamp((t-at)/length*plans.length-i))));
  }
  if(type==='compound-angle-quadrant'){
   const O=[112,64],r=49,P=on(O,r,105),projection=[P[0],O[1]];
   const outline=ink(`M${O[0]+r} ${O[1]}a${r} ${r} 0 1 1 ${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0`,quiet);
   write(0,5,outline,line([47,O[1]],[178,O[1]],quiet),line([O[0],9],[O[0],119],quiet));
   write(6,8,arc(O,20,0,60,blue,{'data-angle-start':'0','data-angle-end':'60'}),line(O,on(O,r,60),blue));
   write(14,9,arc(O,29,60,105,amber,{'data-angle-start':'60','data-angle-end':'105'}),line(O,P,amber,{'data-total-angle':'105'}));
   const drop=ink(Array.from({length:8},(_,i)=>{
    const at=v=>[P[0],P[1]+(O[1]-P[1])*v/8];
    return path(at(i),at(i+.55));
   }).join(''),amber,{'data-cosine-drop':'true'});
   write(30,8,drop,line(O,projection,amber,{'data-cosine':String(Math.cos(radians(105)))}));
   label(38,5,'−',P[0]-4,O[1]+4,amber);
  }else{
   const subtract=type==='compound-angle-subtract',recap=type==='compound-angle-recap';
   const O=[90,104],r=79,final=subtract?15:75;
   const pace=recap ? .44 : subtract ? .82 : 1;
   write(0,2*pace,line([O[0]-15,O[1]],on(O,r+16,0),quiet));
   write(2*pace,4*pace,arc(O,23,0,45,blue,{'data-angle-start':'0','data-angle-end':'45'}),line(O,on(O,r,45),blue));
   write(8*pace,5*pace,arc(O,43,45,final,amber,{'data-angle-start':'45','data-angle-end':String(final)}));
   label(6*pace,3*pace,'45°',O[0]+27,O[1]-15,blue);
   label(13*pace,4*pace,subtract?'−30°':'+30°',subtract?O[0]+50:O[0]+20,subtract?O[1]-32:O[1]-53,amber);
   const moving=line(O,O,amber,{'data-rotation-ray':'true',opacity:0});
   const tip=svg('circle',{r:'2.25',fill:amber,opacity:0});image.append(tip);
   actions.push(t=>{
    const f=clamp((t-8*pace)/(5*pace)), angle=45+(final-45)*f, p=on(O,r,angle);
    moving.setAttribute('d',path(O,p));moving.setAttribute('data-angle',String(angle));tip.setAttribute('cx',String(p[0]));tip.setAttribute('cy',String(p[1]));
    for(const node of [moving,tip])node.setAttribute('opacity',String(clamp(f*10)));
   });
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [at,length,stroke] of strokes)stroke.draw(clamp((t-at)/length));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerCompoundAngleArt=Object.freeze({draw});
})();
