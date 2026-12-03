/* One already-graphed curve, using the existing Integral skill's numerical model and LCD. */
(() => {
 'use strict';
 const M=window.CT54Math;
 const initial=cfg=>({state:'plotted',q:M.parse(cfg.expr),raw:cfg.expr,preset:cfg.bounds,
   low:null,high:null,cursor:null,draft:'',result:null,menuIndex:0,subIndex:0});
 function step(s,key){
   if(s.state==='plotted'&&key==='menu')return {...s,state:'menu'};
   if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
   if(s.state==='submenu'&&key==='6')return {...s,state:'lower',cursor:0};
   if(!['lower','upper'].includes(s.state))return s;
   if(/^\d$/.test(key)||key==='dot'){
     const draft=s.draft+(key==='dot'?'.':key),x=M.number(draft);
     return {...s,draft,cursor:Number.isFinite(x)?x:s.cursor};
   }
   if(key!=='enter'||!s.draft)return s;
   const x=M.number(s.draft);
   if(!Number.isFinite(x))return s;
   if(s.state==='lower')return {...s,state:'upper',low:x,cursor:x,draft:''};
   return {...s,state:'result',high:x,cursor:x,draft:'',result:M.integrate(s.q,s.low,x)};
 }
 function label(s){return s.result?'Integral = '+M.pretty(s.result.total):'TI-Nspire Graphs: '+s.state+(s.draft?' '+s.draft:'');}
 window.ExplainerDensityIntegral=Object.freeze({initial,step,label});
})();
