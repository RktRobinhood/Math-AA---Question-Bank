import assert from 'node:assert/strict';
import {initial,press,replay,watchGroups} from '../calculator-skills/recurring-loan-payments/solver-keypad.mjs';

const step=(s,...keys)=>keys.reduce(press,s);
function balance(principal, rate, count, signedPayment, at) {
  let total=principal;
  for(let n=0;n<count;n++) total=at==='END'?total*(1+rate)+signedPayment:(total+signedPayment)*(1+rate);
  return total;
}
const tol=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
const watch=replay(watchGroups.flat());
assert.equal(watch.target,3);
assert.equal(watch.error,'');
assert.ok(watch.result<0);
tol(balance(8400,(1+.06/12)**3-1,12,watch.result,'END'),0);
const seed={...initial(4),page:'solver',field:4,values:['36','4.2','0','-125','','12','12','END']};
const end=press(seed,'enter');
assert.equal(end.error,'');
tol(end.result,balance(0,.042/12,36,125,'END'));
assert.equal(end.result.toFixed(2),'4786.88');
const begin=step(end,'tab','tab','tab','right','backtab','backtab','backtab','enter');
tol(begin.result,balance(0,.042/12,36,125,'BEGIN'));
const resetResult=step(end,'backtab','neg','1','0','0');
assert.equal(resetResult.values[4],'');
assert.equal(resetResult.values[3],'-100');
assert.equal(resetResult.result,null);
assert.match(press({...end,field:3},'enter').error,/Select FV/);
const zero=press({...seed,values:['36','0','0','-125','','12','12','END']},'enter');
tol(zero.result,4500);
console.log('Recurring finance: existing signed Watch, positive savings, timing, zero rate, and result reset verified.');
const loan={...initial(4),page:'solver',field:4,values:['10','5.4','9600','-420','','12','12','END']};
const outstanding=press(loan,'enter');
assert.ok(outstanding.result<0);
tol(-outstanding.result,balance(9600,.054/12,10,-420,'END'));
assert.notEqual(outstanding.result,press({...loan,values:['24',...loan.values.slice(1)]},'enter').result);
console.log('Outstanding loan balance: ',(-outstanding.result).toFixed(2));
