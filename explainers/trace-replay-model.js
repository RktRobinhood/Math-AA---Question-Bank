/* Adapt the existing CT09 Graph Trace math and LCD to an absolute lesson clock. */
(() => {
 'use strict';
 const M=window.CT09Math;
 const initial=({general=false,breaks=[],angle='RAD',window:fixedWindow=null}={})=>({state:'entry',q:null,w:fixedWindow,raw:'',cursor:0,buffer:'',committed:false,ctrl:false,trigChoice:0,general,breaks,angle,fixedWindow});
 const tokens={dot:'.',minus:'-',plus:'+',neg:'-',x:'x',lparen:'(',rparen:')',div:'/',mul:'*'};
 function step(s,key){
   if(s.general&&s.state==='trig'){
     if(key==='right'||key==='left')return {...s,trigChoice:(s.trigChoice+(key==='right'?1:2))%3};
     if(key==='enter')return {...s,state:'entry',raw:s.raw+['sin(','cos(','tan('][s.trigChoice]};
   }
   if(s.state==='entry'){
     if(s.general&&key==='trig')return {...s,state:'trig',trigChoice:0};
     if(s.general&&key==='ctrl')return {...s,ctrl:!s.ctrl};
     if(s.general&&s.ctrl&&key==='exp')return {...s,ctrl:false,raw:s.raw+'ln('};
     if(s.general&&key==='exp')return {...s,raw:s.raw+'exp('};
     if(key==='enter'){
       const q=s.general?{raw:s.raw,f:window.TIGraphGeneral.parse(s.raw,{angle:s.angle}).evaluate,breaks:s.breaks}:M.parse(s.raw);
       return {...s,state:'graph',q,w:s.fixedWindow??M.windowFor(q)};
     }
     return /^[0-9]$/.test(key)||tokens[key]?{...s,ctrl:false,raw:s.raw+(tokens[key]??key)}:s;
   }
   if(s.state==='graph'&&key==='menu')return {...s,state:'main'};
   if(s.state==='main'&&key==='5')return {...s,state:'traceMenu'};
   if(s.state==='traceMenu'&&key==='1')return {...s,state:'trace',cursor:M.evaluate(s.q,s.cursor)?s.cursor:(s.w.x0+s.w.x1)/2};
   if(s.state==='trace'){
     if(key==='enter'){
       const x=M.readX(s.buffer);if(x===null)return s;
       return {...s,buffer:'',cursor:x,committed:true,w:s.fixedWindow??(x<s.w.x0||x>s.w.x1?M.windowFor(s.q,x):s.w)};
     }
     return /^[0-9]$/.test(key)||tokens[key]&&key!=='x'?{...s,buffer:s.buffer+(tokens[key]??key)}:s;
   }
   return s;
 }
 function label(s){
   if(!s.q)return 'Graph entry: '+M.displayExpr(s.raw);
   if(s.state==='trace'){
     const v=M.evaluate(s.q,s.cursor);
     if(v)return 'Graph Trace f₁: ('+M.prettyX(v.x)+', '+M.pretty(v.y)+')'+(s.buffer?'. Entering '+s.buffer:'');
   }
   return 'Graph of '+M.displayExpr(s.raw);
 }
 window.ExplainerTraceReplay=Object.freeze({initial,step,label});
})();
