import assert from "node:assert/strict";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(),g="t1-ahl-complex-polar/polar-to-cartesian/equation";
let attended=0;
for(let seed=1;seed<=600;seed++){
  const q=E.make({course:"aa-hl",generator:g,level:1,seed});
  const {R,t}=q.params;
  for(const [i,p] of q.parts.entries()){
    const x=R*(i?Math.sin:Math.cos)(Math.PI*t);
    const a=p.answer;
    if(!E.acceptsSquareRoot(a)){assert.equal(E.mark(q,p.label,Math.round(x)).correct,true);continue;}
    const r=Math.round((2*x/R)**2),n=Math.sign(x)*R/2;
    assert.ok(r===2||r===3);
    for(const input of [n+"sqrt("+r+")",n+" * √"+r,n+"sqrt("+4*r+")/2",x.toPrecision(3)]){
      assert.ok(E.mark(q,p.label,input).correct,a.display+" "+input);
    }
    assert.equal(E.mark(q,p.label,(n*1000000+1)+"sqrt("+r+")/1000000").correct,false);
    attended++;
  }
}
assert.ok(attended>450);
function fake(display,value,exact=true){return {parts:[{label:"a",answer:{kind:"number",display,value,exact,sigfigs:3}}]};}
const q=fake("$-\\dfrac{5\\sqrt{3}}{7}$",-5*Math.sqrt(3)/7);
for(const correct of ["−5√3/7","- 5 * SQRT(3) / 7","-5sqrt(12)/14"])assert.ok(E.mark(q,"a",correct).correct);
for(const wrong of ["sqrt(-3)", "sqrt(3)/0","5/7*sqrt(3)","√3+2","3sqrt(9)^2","√999999999999999999", "sqrt(2.5)", "sqrt(2+1)", "√", "1 5√3", "√".repeat(110)]){
  assert.ok(E.mark(q,"a",wrong).invalid,wrong);
}
for(const [display,exact] of [["$2+\\sqrt{3}$",true],["$\\dfrac{1}{\\sqrt{3}}$",true],["$\\sqrt{3}$",false],["$2.5$",false]]){
  assert.equal(E.acceptsSquareRoot(fake(display,1,exact).parts[0].answer),false);
  // Sums and logarithms can be typed too: readable, but still wrong here. Anything else cannot be read.
  const r=E.mark(fake(display,1,exact),"a","√3");
  assert.equal(r.correct,false);
  assert.equal(Boolean(r.invalid),!E.acceptsExactForm(fake(display,1,exact).parts[0].answer));
}
assert.ok(E.mark(fake("$\\pi$",Math.PI),"a","pi").correct);
assert.ok(E.mark(fake("$\\dfrac{1}{2}$",.5),"a","1/2").correct);
assert.ok(Number.isNaN(E.parseNumber("sqrt(2)")));
console.log(600+" independent Polar AA HL variants, "+attended+" symbolic square roots passed, unsupported forms and π/fraction behavior verified.");
