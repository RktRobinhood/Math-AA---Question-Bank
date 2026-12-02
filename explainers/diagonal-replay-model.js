/* Reuse the CT23 matrix templates. Teach one additional expression with exact arithmetic. */
(() => {
 'use strict';
 const M=window.CTMatrix;
 const times=(a,b)=>a.map(row=>[0,1].map(j=>row[0]*b[0][j]+row[1]*b[1][j]));
 function conjugate(A,P){
   if([A,P].some(a=>!Array.isArray(a)||a.length!==2||a.some(r=>r.length!==2||r.some(x=>!Number.isSafeInteger(x)))))
     throw Error('Store both 2 × 2 integer matrices.');
   const [[a,b],[c,d]]=P, det=a*d-b*c;
   if(!det)throw Error('The columns of b must be independent.');
   return times(times([[d,-b],[-c,a]],A),P).map(r=>r.map(v=>M.fstr(M.frac(v,det))));
 }
 const keymap={power:'^',neg:'-',mul:'×',a:'a',b:'b',1:'1'};
 function step(s,key){
   if(!s.diagonal){
     if(s.page==='calc'&&s.vars.a&&s.vars.b&&key==='b'&&!s.input)return {...s,diagonal:true,input:'b'};
     return M.press(s,key);
   }
   if(key==='enter'){
     if(s.input!=='b^-1×a×b')return {...s,error:'Use b inverse times a times b.'};
     const result=conjugate(s.vars.a,s.vars.b);
     return {...s,diagonal:false,history:[...s.history,{kind:'diagonal',name:s.input,result}].slice(-4),input:'',error:''};
   }
   if(key==='del')return {...s,input:s.input.slice(0,-1),error:''};
   return keymap[key]?{...s,input:s.input+keymap[key],error:''}:s;
 }
 window.ExplainerDiagonalReplay=Object.freeze({step,conjugate});
})();
