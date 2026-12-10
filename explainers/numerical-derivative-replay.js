/* TI-Nspire nDerivative command walkthrough. The emulator checks a symmetric
   numerical difference through our existing expression model; it is not TI firmware.
   Command reference: Texas Instruments TI-Nspire CX Reference Guide, nDerivative(). */
(() => {
 'use strict';
 const tokens={lparen:'(',rparen:')',comma:',',eq:'=',plus:'+',minus:'-',mul:'*',power:'^',div:'/'};
 const start=()=>({entry:'',ctrl:false,result:null});
 function evaluate(entry){
   const parts=/^nderivative\((.+),x=(-?\d+(?:\.\d+)?)\)$/i.exec(entry);
   if(!parts)return null;
   const [,expr,x]=parts, at=Number(x), h=1e-5*Math.max(1,Math.abs(at));
   try{
     const f=t=>window.TIFreeCalc.evaluate(expr.replace(/\bx\b/g,()=> '('+t.toFixed(12)+')'),{mode:'RAD'});
     const value=(f(at+h)-f(at-h))/(2*h);
     return Number.isFinite(value)?value:null;
   }catch{return null;}
 }
 function press(state,key){
   if(key==='enter')return {...state,result:evaluate(state.entry),ctrl:false};
   if(key==='ctrl')return {...state,ctrl:!state.ctrl};
   const chunk=key==='exp'?(state.ctrl?'ln(':'e^('):tokens[key]??(/^[a-z0-9]$/.test(key)?key:'');
   return {...state,entry:state.entry+chunk,result:null,ctrl:false};
 }
 const renderEntry=s=>s.entry.replace(/^nderivative/i,'nDerivative').replaceAll('-','−');
 window.ExplainerNumericalDerivative=Object.freeze({start,press,renderEntry});
})();
