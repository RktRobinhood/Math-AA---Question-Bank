/* Playback uses the existing CT11 parser, crossing finder, and LCD. */
(() => {
 'use strict';
 const M=window.CT11Math;
 const initial=({window:bounds={x0:-2,x1:4,y0:-2,y1:10},approximate=false,plotOnly=null}={})=>({state:'entry',q:[null,null],raw:['',''],active:0,windows:bounds,cursor:null,low:null,high:null,typed:'',mark:null,marked:[],approximate,plotOnly});
 const literal={dot:'.',minus:'-',neg:'-',plus:'+',x:'x',square:'^2',power:'^',mul:'*',div:'/',lparen:'(',rparen:')'};
 const input=key=>/^[0-9]$/.test(key)?key:(literal[key]??'');
 function step(s,key){
   if(key==='menu'&&!s.plotOnly&&s.q.every(Boolean))return {...s,state:'menu',cursor:null,low:null,high:null,typed:'',mark:null};
   if(s.state==='menu'&&key==='6')return {...s,state:'submenu'};
   if(s.state==='submenu'&&key==='4')return {...s,state:'lower',cursor:0,typed:''};
   if(s.state==='lower'||s.state==='upper'){
     if(key==='enter'){
       const x=Number(s.typed);
       if(s.typed===''||!Number.isFinite(x))return s;
       if(s.state==='lower')return {...s,state:'upper',low:x,cursor:x,typed:''};
       const model=s.approximate?window.ExplainerExponentialGraph:M;
       const found=model.solve(s.q,s.low,x);
       const mark=found.ok?{x:found.x,y:found.y}:null;
       return {...s,state:'result',high:x,cursor:x,typed:'',mark,marked:mark?[...s.marked,mark]:s.marked,error:found.message||null};
     }
     return input(key)?{...s,typed:s.typed+input(key),cursor:Number.isFinite(Number(s.typed+input(key)))?Number(s.typed+input(key)):s.cursor}:s;
   }
   if(s.state==='entry'&&key==='enter'){
     const q=s.q.slice(), raw=s.raw[s.active];
     q[s.active]=s.plotOnly
       ? {raw,f:window.TIGraphGeneral.parse(raw).evaluate,breaks:s.plotOnly[s.active]||[]}
       : (s.approximate?window.ExplainerExponentialGraph:M).parse(raw);
     return {...s,state:'plotted',q};
   }
   if(s.state==='plotted'&&key==='tab')return {...s,state:'entry',active:1-s.active};
   if(s.state==='entry'&&input(key)){
     const raw=s.raw.slice();raw[s.active]+=input(key);return {...s,raw};
   }
   return s;
 }
 function label(s){
   if(s.mark)return 'Intersection: ('+M.pretty(s.mark.x)+', '+M.pretty(s.mark.y)+')';
   if(s.state==='lower'||s.state==='upper')return (s.state==='lower'?'Lower':'Upper')+' bound: '+s.typed;
   return 'Graphs: '+s.raw.filter(Boolean).map(M.displayExpr).join(' and ');
 }
 window.ExplainerIntersectionReplay=Object.freeze({initial,step,label});
})();
