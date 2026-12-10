import {solveInBounds} from '../calculator-skills/solve/solver.js';
const fields=Object.freeze(['a₃','a₂','a₁','a₀']);
const fieldsFor=degree=>fields.slice(3-Number(degree));
const menus=Object.freeze({
 menu:['2: Number','3: Algebra ▸','4: Calculus'],
 algebra:['1: Numerical Solve','2: Solve System of Linear Equations','3: Polynomial Tools ▸'],
 polynomial:['1: Find Roots of Polynomial…','2: Real Roots of Polynomial','3: Complex Roots of Polynomial']
});
const selected=Object.freeze({menu:1,algebra:2,polynomial:0});
function command(values){
 const terms=values.map(Number).flatMap((a,i)=>{
   if(!a)return [];
   const power=['x³','x²','x',''][i+4-values.length], abs=Math.abs(a);
   return [[a<0?'−':'+',power?(abs===1?power:abs+'·'+power):String(abs)]];
 });
 return 'polyRoots('+terms.map(([sign,t],i)=>(i===0&&sign==='+'?'':sign)+t).join('')+', x)';
}
const initial=()=>({page:'calc',degree:'3',field:0,values:['0','0','0','0'],editing:false,roots:null,error:''});
function allCubicReal(values){
 const [a,b,c,d]=values.map(Number);
 if(![a,b,c,d].every(Number.isFinite)||a===0)throw Error('Use four valid coefficients with a nonzero leading term.');
 if(values.some(v=>String(v).trim()===''||v==='-'))throw Error('Fill all four coefficient fields.');
 const D=4*b*b-12*a*c,bound=2+Math.max(Math.abs(b/a),Math.abs(c/a),Math.abs(d/a));
 const cuts=D>0?[(-2*b-Math.sqrt(D))/(6*a),(-2*b+Math.sqrt(D))/(6*a)].sort((x,y)=>x-y):
   D===0?[-b/(3*a)]:[];
 const all=[-bound,...cuts.filter(x=>-bound<x&&x<bound),bound],found=[];
 const expression=a+'*x^3+('+b+')*x^2+('+c+')*x+('+d+')=0';
 for(let i=1;i<all.length;i++){
   const h=solveInBounds(expression,all[i-1],all[i]);
   if(h.kind==='root'&&!found.some(q=>Math.abs(q-h.root)<1e-8))found.push(h.root===0?0:h.root);
 }
 return found.sort((x,y)=>x-y);
}
function allQuadraticReal(values){
 const [a,b,c]=values.map(Number);
 if(![a,b,c].every(Number.isFinite)||a===0||values.length!==3||values.some(v=>!String(v).trim()))throw Error('Use three coefficients, with a nonzero leading term.');
 const D=b*b-4*a*c;
 if(D<0)return [];
 if(D===0){const u=(-b/(2*a))||0;return [u,u];}
 const u=-.5*(b+(b<0?-1:1)*Math.sqrt(D));
 return [u/a,c/u].map(x=>x||0).sort((x,y)=>x-y);
}
function step(s,key){
 const t={...s,error:''};
 if(key==='menu')return {...t,page:'menu'};
 if(s.page==='menu'&&key==='3')return {...t,page:'algebra'};
 if(s.page==='algebra'&&key==='3')return {...t,page:'polynomial'};
 if(s.page==='polynomial'&&key==='1')return {...t,page:'degree'};
 if(s.page==='degree'&&/^\d$/.test(key))return {...t,degree:key};
 if(s.page==='degree'&&key==='enter')return ['2','3'].includes(s.degree)?{...t,page:'coefficients',field:0,values:Array(Number(s.degree)+1).fill('0'),editing:false}:{...t,error:'Choose degree 2 or 3 for this walkthrough.'};
 if(s.page==='coefficients'&&key==='enter')return {...t,page:'confirm'};
 if(s.page==='coefficients'&&key==='tab')return {...t,field:(s.field+1)%s.values.length,editing:false};
 if(s.page==='coefficients'&&(/^[0-9]$/.test(key)||key==='neg')){
   const values=s.values.slice(), v=s.editing?values[s.field]:'';
   values[s.field]=key==='neg'?(v.startsWith('-')?v.slice(1):'-'+v):v+key;
   return {...t,values,editing:true};
 }
 if(s.page==='confirm'&&key==='enter'){
   try{return {...t,page:'result',roots:(s.degree==='2'?allQuadraticReal:allCubicReal)(s.values)};}
   catch(error){return {...t,page:'coefficients',error:error.message,editing:false};}
 }
 return t;
}
export const ExplainerPolynomialReplay=Object.freeze({fields,fieldsFor,menus,selected,initial,step,command,allCubicReal,allQuadraticReal});
if(typeof window!=='undefined')window.ExplainerPolynomialReplay=ExplainerPolynomialReplay;
