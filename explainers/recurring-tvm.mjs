import {solvePayment,solveFutureValue} from '../calculator-skills/recurring-loan-payments/recurring-payment.mjs';
const seed=Object.freeze({N:300,I:4.2,PV:250000,FV:0,PpY:12,CpY:12,PmtAt:'END'});
const blank=()=>({page:'calc',field:0,values:['0','0','0','0','0','1','1','END'],editing:false,result:null,error:''});
function initial(kind){
 const s=blank();
 if(kind==='previous-loan'){
   s.page='solver';
   s.values=[seed.N,seed.I,seed.PV,solvePayment(seed),seed.FV,seed.PpY,seed.CpY,seed.PmtAt].map(String);
 }
 return s;
}
function step(s,key){
 const e={...s,error:''};
 if(key==='menu')return {...e,page:'menu',editing:false};
 if(s.page==='menu'&&key==='8')return {...e,page:'finance'};
 if(s.page==='finance'&&key==='1')return {...e,page:'solver',field:0};
 if(s.page!=='solver')return e;
 if(['tab','down','up','backtab'].includes(key)){
   return {...e,field:(s.field+(['up','backtab'].includes(key)?7:1))%8,editing:false};
 }
 if(key==='enter'){
   if(![3,4].includes(s.field))return {...e,error:'Select the unknown field before solving.',editing:false};
   const [N,I,PV,Pmt,FV,PpY,CpY]=s.values.slice(0,7).map(Number);
   try{
     const input={N,I,PV,Pmt,FV,PpY,CpY,PmtAt:s.values[7]};
     const value=(s.field===3?solvePayment:solveFutureValue)(input),values=s.values.slice();
     values[s.field]=String(value);
     return {...e,values,result:{field:s.field,value},editing:false};
   }catch(error){return {...e,error:error.message,editing:false};}
 }
 if(s.field===7)return e;
 if(!/^[0-9]$/.test(key)&&!['neg','dot'].includes(key))return e;
 const values=s.values.slice(), old=s.editing?values[s.field]:'';
 values[s.field]=key==='neg'?(old.startsWith('-')?old.slice(1):'-'+old):
   key==='dot'?(old.includes('.')?old:old+'.'):old+key;
 return {...e,values,result:null,editing:true};
}
export const ExplainerRecurringTVM=Object.freeze({initial,step});
if(typeof window!=='undefined')window.ExplainerRecurringTVM=ExplainerRecurringTVM;
