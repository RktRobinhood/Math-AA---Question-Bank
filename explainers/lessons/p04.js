window.QB_EXPLAINERS.lessons.P04 = {
 title:'Integer powers and reading standard form', duration:275, board:'pen',
 audio:{status:'pending', clipDirectory:'audio/p04/', clips:{}},
 calculator:{
   orient:[1.8,4.0,'ee'], replay:[[3.5,'8'],[4.2,'dot'],[4.8,'2'],[5.7,'ee'],[7.8,'neg'],[9.2,'5'],[12.4,'enter']],
   expr:'8.2E-5', path:'../calculator-skills/number-entry/index.html?mode=try&expr=8.2E-5',
   steps:[['8','.','2','EE','(−)','5','Enter the coefficient, then the signed exponent.'],['Enter','Read 0.000082 or its equivalent 8.2E−5.']]
 },
 beats:[
  {id:'P04-01', at:0, voiceEnd:20, name:'Hook', heading:'A negative exponent does not mean a negative answer.', mark:'POWERS',
   lines:[['m','2^3=2\\times2\\times2=8'],['m','2^{-3}=\\frac{1}{2^3}=\\frac18']], write:[[2,7],[11,8]],
   spoken:'Two cubed means three factors of two. It gives eight. Two to the negative third is not negative eight. It is the reciprocal of eight. Putting a minus sign up in the exponent changes the scale, not the sign of a positive base.'},
  {id:'P04-02', at:25, voiceEnd:56, name:'Zero and negative powers', heading:'Step down by dividing by the base.', mark:'EXPONENT LADDER',
   lines:[['m','3^2=9,\\quad 3^1=3,\\quad 3^0=1'],['m','3^{-1}=\\frac13,\\quad 3^{-2}=\\frac19'],['m','a^0=1,\\quad a^{-n}=\\frac{1}{a^n}\\quad(a\\ne0)']], write:[[2,8],[11,8],[21,8]],
   spoken:'Start with nine, which is three squared. Each step down the exponent means divide by three. We go from nine to three to one, and then to one third and one ninth. The same pattern works for any nonzero base. Zero as a base is excluded from these rules because the backward steps would divide by zero.'},
  {id:'P04-03', at:61, voiceEnd:88, name:'Large and small numbers', heading:'Find the coefficient. Check the scale.', mark:'STANDARD FORM',
   lines:[['m','349\\,000=3.49\\times10^5'],['m','0.000082=8.2\\times10^{-5}'],['m','a\\times10^k,\\quad 1\\le a<10,\\quad k\\in\\mathbb Z']], write:[[2,7],[10,8],[19,7]],
   spoken:'For a positive number in standard form, choose a coefficient from one up to but not including ten. Three hundred and forty-nine thousand is three point four nine times ten to the fifth. Tiny numbers need a negative exponent. Zero point zero zero zero zero eight two is eight point two times ten to the negative fifth.'},
  {id:'P04-04', at:93, voiceEnd:118, name:'Read calculator notation', heading:'E−5 means times ten to the negative fifth.', mark:'TI-NSPIRE CALCULATOR', calculator:true,
   lines:[['m','8.2\\mathrm{E}{-5}=8.2\\times10^{-5}']], write:[[13,9]],
   spoken:'On the TI-Nspire Calculator page, enter eight point two, then E E. Use the negative key for the exponent, then five. Press Enter. Depending on the display mode it can show the decimal or eight point two E negative five. E stands for times ten to the power. The display is shorthand: write the full standard form on paper.'},
  {id:'P04-05', at:123, voiceEnd:144, name:'Your turn', heading:'Read the scale before you calculate.', mark:'YOUR TURN',
   lines:[['m','4.7\\mathrm{E}{-4}'],['m','5^{-2}']], write:[[2,6],[9,6]],
   spoken:'Write four point seven E negative four in full standard form, then as an ordinary decimal. Separately, evaluate five to the negative second as a fraction. Before writing any zeros, ask yourself what size the answers should be.'},
  {id:'P04-06', at:148, voiceEnd:148, name:'Think', heading:'Both answers are positive and less than one.', mark:'PAUSE & SOLVE',
   lines:[['m','4.7\\mathrm{E}{-4}'],['m','5^{-2}']], write:[[0,1],[0,1]],
   challenge:true, hint:'A factor of ten to the negative fourth means divide by ten four times.', spoken:''},
  {id:'P04-07', at:191, voiceEnd:215, name:'Reveal', heading:'Both negative exponents make reciprocals.', mark:'SOLUTION',
   lines:[['m','4.7\\mathrm{E}{-4}=4.7\\times10^{-4}'],['m','=4.7\\div10\\,000=0.00047'],['m','5^{-2}=\\frac{1}{5^2}=\\frac{1}{25}']], write:[[2,7],[9,8],[17,7]],
   spoken:'Four point seven E negative four means four point seven times ten to the negative fourth. Divide four point seven by ten thousand. The result is zero point zero zero zero four seven. Five to the negative second means the reciprocal of five squared: one twenty-fifth.'},
  {id:'P04-08', at:220, voiceEnd:244, name:'Normalize a coefficient', heading:'Change the coefficient without changing the value.', mark:'QUICK CHECK',
   lines:[['m','82\\times10^{-6}'],['m','=(8.2\\times10)\\times10^{-6}'],['m','=8.2\\times10^{-5}']], write:[[2,5],[8,8],[17,6]],
   spoken:'Eighty-two times ten to the negative sixth is a number, but not yet written in standard form. Replace eighty-two by eight point two times ten. Combining that ten with the power of ten increases the exponent by one, from negative six to negative five. The value did not change.'},
  {id:'P04-09', at:249, voiceEnd:270, name:'Takeaway', heading:'Read the coefficient and exponent separately.', mark:'RECAP',
   lines:[['m','a^{-n}=\\frac{1}{a^n}\\quad(a\\ne0)'],['m','8.2\\mathrm{E}{-5}=8.2\\times10^{-5}']], write:[[2,8],[11,8]],
   spoken:'For a nonzero base, a negative exponent gives the reciprocal. A calculator E display tells you the coefficient and then the power of ten. In standard form, keep the positive coefficient between one and ten, with ten excluded.'}
 ]
};
