/* Reuse the shared TI matrix template and calculate the three transformation checks. */
(() => {
 'use strict';
 const M=window.CTMatrix;
 const initial=cfg=>({...M.start(),vars:structuredClone(cfg.seed)});
 const product=(a,b)=>{
  if(!a?.length||!b?.length||a[0].length!==b.length)throw Error('Dimension mismatch.');
  return a.map(row=>b[0].map((_,j)=>row.reduce((sum,v,i)=>sum+v*b[i][j],0)));
 };
 const add=(a,b)=>{
  if(a.length!==b?.length||a[0].length!==b[0].length)throw Error('Dimension mismatch.');
  return a.map((row,i)=>row.map((v,j)=>v+b[i][j]));
 };
 const determinant=a=>a[0][0]*a[1][1]-a[0][1]*a[1][0];
 function step(s,key){
  if(s.page==='menu'&&s.menu===1&&key==='3')return {...s,page:'calc',input:'det(',ctrl:false,error:''};
  if(s.page!=='calc'||s.ctrl||!s.vars.m)return M.press(s,key);
  const u=s.input, W=s.vars;
  const tokens={m:'m',n:'n',p:'p',t:'t',mul:'×',plus:'+',rparen:')'};
  if(key!=='enter'){
   if(tokens[key])return {...s,input:u+tokens[key],error:''};
   return M.press(s,key);
  }
  let entry;
  if(u==='n×m')entry={kind:'matrix-product',name:u,result:product(W.n,W.m)};
  if(u==='det(n×m)')entry={kind:'determinant-scalar',name:u,result:determinant(product(W.n,W.m))};
  if(u==='m×p+t')entry={kind:'matrix-point',name:u,result:add(product(W.m,W.p),W.t)};
  return entry?{...s,input:'',error:'',history:[...s.history,entry].slice(-4)}:M.press(s,key);
 }
 window.ExplainerMatrixTransformReplay=Object.freeze({initial,step,product,determinant});
})();
