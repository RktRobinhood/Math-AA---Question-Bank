/* The existing numerical solver supplies the function evaluation and bracketed crossing. */
import {parseEquation,solveInBounds} from '../calculator-skills/solve/solver.js';
function parse(raw){
 const q=parseEquation(raw+'=x-x');
 return {raw,f:q.l};
}
function solve(pair,left,right){
 if(!Number.isFinite(left)||!Number.isFinite(right)||left>=right)return {ok:false,message:'Place the upper bound to the right of the lower one.'};
 const v=solveInBounds(pair[0].raw+'='+pair[1].raw,left,right);
 if(v.kind!=='root')return {ok:false,message:v.message??'Choose bounds around one crossing.'};
 return {ok:true,x:v.root,y:pair[0].f(v.root)};
}
export const ExplainerExponentialGraph=Object.freeze({parse,solve});
if(typeof window!=='undefined')window.ExplainerExponentialGraph=ExplainerExponentialGraph;
