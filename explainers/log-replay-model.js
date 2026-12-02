/* TI-Nspire log template over the shared Calculator Skills numerical engine. */
(() => {
 'use strict';
 const initial=()=>({ctrl:false,fn:'',field:'',base:'',arg:'',left:'',rows:[]});
 const prefix=s=>s.fn==='log'?'log'+(s.base==='10'?'₁₀':s.base||'□'):s.fn;
 const printable=s=>(s.left?s.left+' ÷ ':'')+(s.fn?prefix(s)+'('+(s.arg||'□')+')':'');
 function step(old,key){
   const s={...old,ctrl:false};
   if(key==='ctrl')return {...s,ctrl:!old.ctrl};
   if(old.ctrl&&key==='tenpow')return {...s,fn:'log',field:'base',base:'',arg:''};
   if(old.ctrl&&key==='exp')return {...s,fn:'ln',field:'argument',base:'',arg:''};
   if(!s.fn)return s;
   if(key==='right'){
     if(s.field==='base')return {...s,field:'argument',base:s.base||'10'};
     if(s.field==='exponent')return {...s,field:'argument',arg:s.arg+')'};
     return s;
   }
   if(key==='exp'&&s.field==='argument'&&!s.arg)return {...s,field:'exponent',arg:'e^('};
   if(key==='div'&&s.fn==='ln'&&s.arg&&!s.left)return {...s,left:'ln('+s.arg+')',fn:'',field:'',base:'',arg:''};
   if(key==='enter'){
     const arg=s.field==='exponent'?s.arg+')':s.arg, base=Number(s.base||10);
     if(!arg||s.fn==='log'&&base!==10)throw Error('The common logarithm demonstration requires base 10 and a positive argument.');
     const source=(s.left?s.left+'/':'')+s.fn+'('+arg+')',value=window.TIFreeCalc.evaluate(source);
     return {...initial(),rows:[...s.rows,{text:(s.left?s.left+' ÷ ':'')+(s.fn==='log'?'log₁₀':'ln')+'('+arg.replace('e^(1)','e¹')+')',value}]};
   }
   if(/^[0-9]$/.test(key)||key==='dot'){
     const field=s.field==='base'?'base':'arg';
     return {...s,[field]:s[field]+(key==='dot'?'.':key)};
   }
   return s;
 }
 window.ExplainerLogReplay=Object.freeze({initial,step,printable});
})();
