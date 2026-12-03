(() => {
 const groups=[
  [4,['menu','6','6'],'With f₁(x) = x/2 graphed, open Analyze Graph → Integral.'],
  [11,['0','enter'],'Set the lower bound to 0.'],
  [17,['1','dot','4','1','4','enter'],'Enter 1.414 as the upper bound.']
 ];
 const labels={menu:'Menu',dot:'.',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S17={
 title:'Continuous random variables: densities and moments',duration:350,board:'pen',
 audio:{status:'pending',clipDirectory:'audio/s17/',clips:{}},
 calculator:{kind:'density-integral',expr:'x/2',bounds:[0,1.414],
  replay:groups.flatMap(([t,keys])=>keys.map((key,i)=>[t+i*1.35,key])),
  steps:groups.map(([,keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
  path:'../calculator-skills/integral/index.html?mode=try&expr=x%2F2&lower=0&upper=1.414'},
 beats:[
  {id:'S17-01',at:0,voiceEnd:23,name:'See how an interval carries probability',heading:'Probability is area, not height.',mark:'HOOK',
   visual:'stats-density-hook',diagramEnd:18,lines:[],write:[],
   spoken:'Think of an exact waiting time, down to infinitely many decimal places. One point has no width, so it has no probability in a continuous model. Give the point an interval and the region underneath has an area. That is the probability of landing inside the interval.'},
  {id:'S17-02',at:29,voiceEnd:72,name:'Distinguish density, mean and variance',heading:'Weight by x for the mean.',mark:'METHOD',
   lines:[['m','f(x)\\geq0,\\qquad\\int f(x)\\,\\mathrm dx=1'],['m','\\mathrm E(X)=\\int xf(x)\\,\\mathrm dx'],['m','\\operatorname{Var}(X)=\\mathrm E(X^2)-[\\mathrm E(X)]^2']],write:[[2,13],[17,14],[34,14]],
   spoken:'A density cannot be negative, and its total area is one. Integrate the density over an interval for probability. Multiply by x before integrating to find the mean, and by x squared for the second moment. Variance is that second moment minus the mean squared. For discrete variables, the same ideas use sums over values, weighted by their probabilities.'},
  {id:'S17-03',at:84,voiceEnd:122,name:'Find the normalizing constant and the mean',heading:'Make the whole area one.',mark:'WORKED EXAMPLE',
   visual:'stats-density-symmetric',diagramEnd:18,
   lines:[['m','f(x)=kx(3-x),\\quad 0\\leq x\\leq3'],['m','1=k\\int_0^3(3x-x^2)\\,\\mathrm dx=\\dfrac{9k}{2}'],['m','k=\\dfrac29,\\quad \\mathrm E(X)=\\dfrac32']],write:[[1,10],[13,13],[29,14]],
   spoken:'This parabolic density is zero outside zero to three. Inside, it is k times x times three minus x. Integrating x times three minus x gives three halves x squared minus x cubed over three. The area is nine halves times k. Set it to one, so k is two ninths. The curve is symmetric about one point five, which gives the mean and median.'},
  {id:'S17-04',at:135,voiceEnd:168,name:'Integrate the second moment and then subtract',heading:'Second moment is not yet variance.',mark:'WORKED EXAMPLE',
   lines:[['m','\\mathrm E(X^2)=\\dfrac29\\int_0^3(3x^3-x^4)\\,\\mathrm dx'],['m','\\mathrm E(X^2)=\\dfrac{27}{10}'],['m','\\operatorname{Var}(X)=\\dfrac{27}{10}-\\left(\\dfrac32\\right)^2=\\dfrac9{20}']],write:[[2,11],[15,8],[25,12]],
   spoken:'Multiply the density by x squared for the second moment. The integrand is two ninths times three x cubed minus x to the fourth. The integral is twenty-seven tenths. Subtract the square of the mean to get nine twentieths. By contrast, the mode comes from the highest density, not from either moment.'},
  {id:'S17-05',at:177,voiceEnd:196,name:'Your turn: find a median by area',heading:'Where is half the area?',mark:'YOUR TURN',
   visual:'stats-density-try',diagramEnd:13,
   lines:[['m','f_Y(y)=\\dfrac y2,\\quad 0\\leq y\\leq2']],write:[[2,12]],
   spoken:'Now Y has density y over two between zero and two, and zero elsewhere. Find its median. The graph rises, so half the area is not necessarily halfway along the horizontal axis.'},
  {id:'S17-06',at:200,voiceEnd:200,name:'Think',heading:'Write your half-area equation.',mark:'PAUSE & SOLVE',
   visual:'stats-density-pause',
   lines:[],write:[],hint:'Use y²/4 as the antiderivative.',challenge:true,spoken:''},
  {id:'S17-07',at:240,voiceEnd:276,name:'Solve for the positive median',heading:'Half the area is left of √2.',mark:'SOLUTION',
   visual:'stats-density-reveal',diagramEnd:25,
   lines:[['m','\\displaystyle\\int_0^m\\dfrac y2\\,\\mathrm dy=\\dfrac{m^2}{4}=\\dfrac12'],['m','m=\\sqrt2']],write:[[3,14],[27,12]],
   spoken:'Integrate y over two from zero to m. That gives m squared over four. Set it to one half, so m squared is two. Because m lies between zero and two, use the positive square root. The median is greater than one: more density is packed near the right end, so the left half needs more horizontal width.'},
  {id:'S17-08',at:287,voiceEnd:321,name:'TI-Nspire: check the half-area numerically',heading:'Check the area up to 1.414.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
   lines:[['m','\\displaystyle\\int_0^{1.414}\\dfrac x2\\,\\mathrm dx\\approx0.5']],write:[[21,11]],
   spoken:'The Graphs page already shows x divided by two. The x is just the calculator’s name for the horizontal variable. Open Analyze Graph, then Integral. Set the lower bound to zero and the upper bound to one point four one four. The area reads just under one half because we rounded the bound. Keep root two as the exact median.'},
  {id:'S17-09',at:333,voiceEnd:344,name:'Tell a median from a mode',heading:'Median: half the area. Mode: highest point.',mark:'KEEP THIS',
   lines:[],write:[],
   spoken:'Normalize the density, integrate for probability, and weight by the right power for each moment. A median divides area. A mode maximizes the density.'}
 ]};
})();
