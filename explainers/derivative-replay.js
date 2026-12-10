(() => {
 'use strict';
 function initial(cfg){
  const q=window.CT51Math.parse(cfg.expression), x=cfg.center, w=cfg.view??{x0:x-4,x1:x+4,y0:-2,y1:22};
  return {state:'entry',raw:'',q,w,cursor:x,mark:null};
 }
 function step(s,key){
  const M=window.CT51Math;
  if(s.state==='entry'){
   if(key==='enter')return {...s,state:'plotted',q:M.parse(s.raw)};
   const chars={x:'x',power:'^',plus:'+',minus:'-'},next=chars[key]??(/^[0-9]$/.test(key)?key:'');return next?{...s,raw:s.raw+next}:s;
  }
  if(s.state==='plotted'&&key==='menu')return {...s,state:'menu'};
  if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
  if(s.state==='submenu'&&key==='5')return {...s,state:'point'};
  if(s.state==='point'){
   if(key==='right'||key==='left')return {...s,cursor:s.cursor+(key==='right'?1:-1)*(s.w.x1-s.w.x0)/32};
   if(key==='select')return {...s,state:'result',mark:M.derivative(s.q,s.cursor)};
  }
  return s;
 }
 function label(s){
  if(s.mark)return 'TI-Nspire graph: dy/dx = '+window.CT51Math.pretty(s.mark.slope)+' at x = '+s.cursor+'.';
  return 'TI-Nspire Graphs: '+({entry:'function entry '+s.raw,plotted:'plot of '+s.raw,menu:'Graphs menu',submenu:'Analyze Graph submenu',point:'select one point, x = '+s.cursor}[s.state]);
 }
 window.ExplainerDerivativeReplay=Object.freeze({initial,step,label});
})();
