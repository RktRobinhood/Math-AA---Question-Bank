/* Type real keys and pass the completed command to the native CT42 model. */
(() => {
 'use strict';
 const characters={lparen:'(',rparen:')',comma:',',dot:'.',minus:'-'};
 const start=()=>({entry:'',result:null});
 function press(state,key){
   if(key==='enter')return {...state,result:window.CT42Math.calculator(state.entry)};
   const part=characters[key]??(/^[a-z0-9]$/.test(key)?key:'');
   return part?{entry:state.entry+part,result:null}:state;
 }
 window.ExplainerPoissonCommand=Object.freeze({start,press});
})();
