/* The existing graph minimum workflow: a cursor, two bounds, and a pinned result. */
import * as M from '../calculator-skills/model.js';
const initial=()=>({state:'entry',q:null,raw:'',cursor:null,low:null,high:null,extremum:null,ghost:false,highlightTarget:true});
const notation={minus:'-',plus:'+',x:'x',square:'^2'};
function step(s,key){
 if(s.state==='entry'){
   if(key==='enter')return {...s,state:'plotted',q:M.parseQuadratic(s.raw)};
   return /^[0-9]$/.test(key)||notation[key]?{...s,raw:s.raw+(notation[key]??key)}:s;
 }
 if(s.q&&key==='menu')return {...s,state:'menu'};
 if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
 if(s.state==='submenu'&&key==='2')return {...s,state:'lower',cursor:s.q.x};
 if(s.state==='lower'||s.state==='upper'){
   if(key==='left'||key==='right'){
     const w=M.windowFor(s.q);
     return {...s,cursor:M.clamp(s.cursor+(key==='left'?-1:1)*w.h/10,w.x0,w.x1)};
   }
   if(key==='enter'){
     const x=Number(s.cursor.toFixed(5));
     if(s.state==='lower')return {...s,state:'upper',low:x};
     const result=M.graphMinimum(s.q,s.low,x);
     return {...s,state:'result',high:x,extremum:result.ok?{x:result.x,y:result.y}:null,ghost:result.ok,error:result.message??null};
   }
 }
 if(s.state==='result'&&key==='enter')return {...s,ghost:false};
 return s;
}
function label(s){
 if(s.extremum)return 'Graph minimum: ('+M.pretty(s.extremum.x)+', '+M.pretty(s.extremum.y)+')';
 if(s.state==='lower'||s.state==='upper')return (s.state==='lower'?'Lower':'Upper')+' bound: '+M.pretty(s.cursor);
 return 'Graphs: '+M.displayExpr(s.raw);
}
const painter=()=>import('../calculator-skills/screen.js');
export const ExplainerMinimumReplay=Object.freeze({initial,step,label,painter});
if(typeof window!=='undefined')window.ExplainerMinimumReplay=ExplainerMinimumReplay;
