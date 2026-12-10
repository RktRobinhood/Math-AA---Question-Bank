(() => {
 'use strict';
 function initial(cfg){
  const M=window.CT12MaxMath;
  return {state:'plotted',q:M.parse(cfg.expr),raw:cfg.expr,allowed:cfg.bounds.slice(),center:cfg.center??0,step:cfg.step??.25,windows:cfg.view,cursor:null,low:null,high:null,mark:null,typed:'',error:null};
 }
 function step(s,key){
  const M=window.CT12MaxMath;
  if(s.state==='plotted'&&key==='menu')return {...s,state:'menu'};
  if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
  if(s.state==='submenu'&&key==='3')return {...s,state:'lower',cursor:s.center};
  if(!['lower','upper'].includes(s.state))return s;
  if(key==='left'||key==='right')return {...s,cursor:s.cursor+(key==='left'?-1:1)*s.step};
  if(key!=='enter')return s;
  if(s.state==='lower')return {...s,state:'upper',low:s.cursor};
  const r=M.peak(s.q,s.low,s.cursor);
  return {...s,state:'result',high:s.cursor,mark:r.mark??null,error:r.message??null};
 }
 function label(s){
  if(s.mark)return 'Local maximum: ('+s.mark.x+', '+s.mark.y+')';
  return 'TI-Nspire Graphs: '+s.state+(s.cursor===null?'':', cursor x = '+s.cursor);
 }
 window.ExplainerStationaryReplay=Object.freeze({initial,step,label});
})();
