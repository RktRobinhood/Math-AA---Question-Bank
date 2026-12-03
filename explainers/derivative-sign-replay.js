(() => {
 'use strict';
 function initial(){return {state:'entry',raw:'',q:null,low:null,high:null,cursor:null,mark:null,zeros:[],samples:[],menuPick:5,traceEntry:null,traceResult:false,view:{x0:-3,x1:3,y0:-12,y1:6}};}
 function step(s,key){
  const M=window.CT10Math;
  if(s.state==='entry'){
   if(key==='enter')return {...s,state:'plotted',q:M.parse(s.raw)};
   const chars={'3':'3',minus:'-',x:'x',square:'^2'};return chars[key]?{...s,raw:s.raw+chars[key]}:s;
  }
  if(key==='menu')return {...s,state:'menu',low:null,high:null,cursor:null,mark:null,menuPick:s.zeros.length===2?4:5,traceEntry:null,traceResult:false};
  if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
  if(s.state==='menu'&&key==='5')return {...s,state:'trace-menu'};
  if(s.state==='trace-menu'&&key==='1')return {...s,state:'trace',cursor:0};
  if(s.state==='submenu'&&key==='1')return {...s,state:'lower',cursor:0};
  if(s.state==='lower'||s.state==='upper'){
   if(key==='left'||key==='right')return {...s,cursor:s.cursor+(key==='left'?-.5:.5)};
   if(key==='enter'&&s.state==='lower')return {...s,state:'upper',low:s.cursor};
   if(key==='enter'){
    const z=M.zero(s.q,s.low,s.cursor);
    return z.ok?{...s,state:'result',mark:z,zeros:[...s.zeros,z.x],high:s.cursor}:{...s,state:'result',error:z.message};
   }
  }
  if(s.state==='trace'){
   if(/^\d$/.test(key))return {...s,traceEntry:(s.traceEntry??'')+key,traceResult:false};
   if(key==='enter'&&s.traceEntry!==null){
    const x=Number(s.traceEntry),y=s.q.f(x);
    return {...s,cursor:x,traceEntry:null,traceResult:true,samples:[...s.samples,[x,y]]};
   }
  }
  return s;
 }
 function label(s){
  if(s.traceResult)return 'Graph Trace: ('+s.cursor+', '+s.q.f(s.cursor)+')';
  if(s.mark)return 'Zero at x = '+s.mark.x;
  return 'TI-Nspire Graphs: '+({entry:'function entry '+s.raw,plotted:'plot of '+s.raw,menu:'Graphs menu',submenu:'Analyze Graph submenu',lower:'Lower bound: '+s.cursor,upper:'Upper bound: '+s.cursor,'trace-menu':'Trace menu',trace:'Graph Trace'}[s.state]??s.state);
 }
 window.ExplainerDerivativeSignReplay=Object.freeze({initial,step,label});
})();
