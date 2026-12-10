/* Native CT03 counting followed by the same numeric entry used in Scientific notation. */
(() => {
 'use strict';
 const initial=()=>({count:window.CT03.base(),number:null});
 function step(old,key){
   const C=window.CT03,M=window.CT01Math;
   if(old.number)return {...old,number:M.pressed(old.number,key)};
   const count=C.key(old.count,key), result=count.rows.at(-1);
   return {count,number:result?M.pristine('calc',result.value):null};
 }
 window.ExplainerBinomialReplay=Object.freeze({initial,step});
})();
