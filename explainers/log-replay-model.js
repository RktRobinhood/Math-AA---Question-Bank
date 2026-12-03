/* TI-Nspire log template over the shared Calculator Skills numerical engine. */
(() => {
 'use strict';
 const initial=()=>({ctrl:false,fn:'',field:'',base:'',arg:'',left:'',rows:[]});
 const prefix=s=>s.fn==='log'?'log'+(s.base==='10'?'₁₀':s.base||'□'):s.fn;
 const printable=s=>(s.left?s.left+' ÷ ':'')+(s.fn?prefix(s)+'('+(s.arg||'□')+')':'');
 function step(old,key){
   const s={...old,ctrl:false,error:''};
   if(key==='esc')return {...initial(),rows:s.rows};
   if(key==='ctrl')return {...s,ctrl:!old.ctrl};
   if(old.ctrl&&key==='tenpow')return {...s,fn:'log',field:'base',base:'',arg:''};
   if(old.ctrl&&key==='exp')return {...s,fn:'ln',field:'argument',base:'',arg:''};
   if(!s.fn)return s;
   if(key==='left'&&s.fn==='log'&&s.field==='argument')return {...s,field:'base'};
   if(key==='del'){
     const field=s.field==='base'?'base':'arg';
     return {...s,[field]:s[field].slice(0,-1)};
   }
   if(key==='right'){
     if(s.field==='base')return {...s,field:'argument',base:s.base||'10'};
     if(s.field==='exponent')return {...s,field:'argument',arg:s.arg+')'};
     return s;
   }
   if(key==='exp'&&s.field==='argument'&&!s.arg)return {...s,field:'exponent',arg:'e^('};
   if(key==='div'&&s.fn==='ln'&&s.arg&&s.field==='argument'&&!s.left)return {...s,left:'ln('+s.arg+')',fn:'',field:'',base:'',arg:''};
   if(key==='enter'){
     const arg=s.field==='exponent'?s.arg+')':s.arg, base=Number(s.base||10);
     if(!arg)return {...s,error:'Enter a positive argument.'};
     if(s.fn==='log'&&(!(base>0)||base===1))return {...s,error:'The base must be positive and cannot be 1.'};
     try{
       const source=(s.left?s.left+'/':'')+s.fn+'('+arg+')';
       const value=s.fn==='log'&&base!==10
         ? window.TIFreeCalc.evaluate('ln('+arg+')')/Math.log(base)
         : window.TIFreeCalc.evaluate(source);
       if(!Number.isFinite(value))throw new Error('Undefined logarithm');
       const text=(s.left?s.left+' ÷ ':'')+(s.fn==='log'?'log'+(base===10?'₁₀':base):'ln')+'('+arg.replace('e^(1)','e¹')+')';
       return {...initial(),rows:[...s.rows,{text,value,fn:s.fn,base,arg}]};
     }catch{return {...s,error:'A real logarithm needs a positive argument; also check that the denominator is nonzero.'};}
   }
   if(/^[0-9]$/.test(key)||key==='dot'){
     const field=s.field==='base'?'base':'arg';
     return {...s,[field]:s[field]+(key==='dot'?'.':key)};
   }
   return s;
 }
 window.ExplainerLogReplay=Object.freeze({initial,step,printable});
})();
