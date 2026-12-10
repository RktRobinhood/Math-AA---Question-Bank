/* The shared TI matrix template, with a 3 × 3 square for the walk count. */
(() => {
 'use strict';
 const M=window.CTMatrix;
 const square=a=>a.map(row=>a[0].map((_,j)=>row.reduce((sum,v,i)=>sum+v*a[i][j],0)));
 function step(s,key){
  if(s.page==='dims'&&key==='enter'&&s.field<3&&s.dim.join(',')==='3,3'){
   return {...s,page:'cells',cells:Array(9).fill(''),cell:0,error:''};
  }
  if(s.page==='calc'&&s.input==='m'&&s.vars.m&&key==='square')return {...s,input:'m^2',error:''};
  if(s.page==='calc'&&s.input==='m^2'&&key==='enter'){
   const entry={kind:'adjacency-square',name:'m²',result:square(s.vars.m)};
   return {...s,input:'',error:'',history:[...s.history,entry].slice(-4)};
  }
  return M.press(s,key);
 }
 window.ExplainerAdjacencyReplay=Object.freeze({step,square});
})();
