(() => {
 const steps=[
  [['menu','6','6'],'With the function plotted, open Analyze Graph → Integral.'],
  [['0','enter'],'Set and confirm the lower bound x = 0.'],
  [['4','enter'],'Set the upper bound x = 4 and read the shaded result.']
 ];
 const labels={menu:'Menu',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.C05={
  title:'Antidifferentiation and definite integrals',duration: 254.1,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/c05/', clips:{'C05-01':'C05-01.mp3','C05-02':'C05-02.mp3','C05-03':'C05-03.mp3','C05-04':'C05-04.mp3','C05-06':'C05-06.mp3','C05-07':'C05-07.mp3','C05-08':'C05-08.mp3'}},
  calculator:{kind:'density-integral',expr:'4x-x^2',bounds:[0,4],replay:steps.flatMap(([keys])=>keys).map((key,i)=>[[5.2,6.3,7.4,8.9,9.8,10.7,12.4][i],key]),
   steps:steps.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/integral/index.html?mode=try&expr=4x-x%5E2&lower=0&upper=4'},
  beats:[
   {id:'C05-01',at:0,voiceEnd:15.2,name:'Build an amount from a rate',heading:'The rate tells you how much was added.',mark:'HOOK',
    visual:'calc-integral-tank',diagramEnd:24,lines:[],write:[],
    spoken:'A tank starts with some water already in it. The tap runs faster over time. The area under the rate graph tells you how much water was added, but it does not tell you how much was there to begin with. Integration separates those two ideas.'},
   {id:'C05-02',at:27.5,voiceEnd:55,name:'Reverse the power rule and distinguish the two integrals',heading:'An unknown start is a constant.',mark:'METHOD',
    lines:[['m','\\int x^n\\,\\mathrm dx=\\dfrac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)'],['m','\\int_a^b f(x)\\,\\mathrm dx=F(b)-F(a)'],['t','Use an antiderivative F of f on the interval.']],write:[[4.7,13],[20.2,7.8],[28,12]],
    spoken:'Antidifferentiation reverses differentiation. For the power rule, add one to the exponent and divide by the new power. This rule cannot be used when the new power would be zero. Add a constant, because differentiating would erase it. A known point can tell you the constant. A definite integral gives signed change: subtract the antiderivative at the lower limit from its value at the upper limit.'},
   {id:'C05-03',at:71,voiceEnd:98,name:'Use a known point to find the constant',heading:'One point picks out one curve.',mark:'WORKED EXAMPLE',
    visual:'calc-integral-family',diagramEnd:35,
    lines:[['m','\\dfrac{\\mathrm dy}{\\mathrm dx}=3x^2+x,\\quad y(1)=10'],['m','y=x^3+\\dfrac{x^2}{2}+C'],['m','10=1+\\dfrac12+C\\quad\\Longrightarrow\\quad C=\\dfrac{17}{2}'],['m','y=x^3+\\dfrac{x^2}{2}+\\dfrac{17}{2}']],write:[[2.5,6],[8.5,6.6],[15.1,8.2],[23.3,9]],
    spoken:'If the rate is three x squared plus x, the antiderivative is x cubed plus half x squared plus C. Every vertical shift has the same derivative. We are told that at x equals one, y equals ten. Substitute the point. Ten equals one plus a half plus C, so C equals seventeen over two. This picks the one curve that passes through one, ten.'},
   {id:'C05-04',at:109.5,voiceEnd:124,name:'Your turn: find the area enclosed by the x-axis and parabola',heading:'Find the bounds before you integrate.',mark:'YOUR TURN',
    visual:'calc-integral-question',diagramEnd:13,
    lines:[['m','y=4x-x^2'],['t','Find the area enclosed by the curve and the x-axis.']],write:[[2.5,4.2],[6.7,9]],
    spoken:'Find the area enclosed by four x minus x squared and the x-axis. First find the intercepts. The shaded region is above the axis, so over that interval the definite integral is the geometric area.'},
   {id:'C05-05',at:128.7,voiceEnd:128.7,name:'Think',heading:'Use the two intercepts as bounds.',mark:'PAUSE & SOLVE',
    visual:'calc-integral-question',
    lines:[['m','y=4x-x^2'],['t','Find the area enclosed by the curve and the x-axis.']],write:[[0,1],[0,1]],
    hint:'Factor as x times (4 minus x), then integrate between the intercepts.',challenge:true,spoken:''},
   {id:'C05-06',at:173.7,voiceEnd:200.3,name:'Subtract the lower bound and report the exact area',heading:'Upper minus lower.',mark:'SOLUTION',
    visual:'calc-integral-area',diagramEnd:29,
    lines:[['m','x(4-x)=0\\quad\\Longrightarrow\\quad x=0,4'],['m','\\int_0^4(4x-x^2)\\,\\mathrm dx=\\left[2x^2-\\dfrac{x^3}{3}\\right]_0^4'],['m','32-\\dfrac{64}{3}=\\dfrac{32}{3}\\text{ square units}']],write:[[2.5,6],[8.5,9],[17.5,12]],
    spoken:'The curve meets the axis at zero and four. An antiderivative is two x squared minus x cubed over three. At four that is thirty-two minus sixty-four thirds. At zero it is zero. Subtract the lower value, giving thirty-two thirds square units. No plus C is needed for the evaluated definite integral, because the two constants would cancel.'},
   {id:'C05-07',at:206.7,voiceEnd:231.8,name:'TI-Nspire: shade and evaluate the integral',heading:'Show the bounds, not only the decimal.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','\\int_0^4(4x-x^2)\\,\\mathrm dx\\approx10.6667']],write:[[14.5,10]],
    spoken:'The Graphs page already shows four x minus x squared. Select Analyze Graph, then Integral. Enter zero for the lower bound and four for the upper. Watch the region shade in. The display is about ten point six six seven to five significant figures. Write the integral you evaluated; the decimal alone doesn’t show which area you found.'},
   {id:'C05-08',at:235.3,voiceEnd:250.6,name:'Decide which kind of integral you need',heading:'Family of curves, or one accumulated change?',mark:'KEEP THIS',lines:[],write:[],
    spoken:'An indefinite integral gives a family of curves, so include C. A definite integral gives signed accumulation between two bounds. When the question asks for geometric area, check which side of the axis the region is on.'}
  ]};
})();
