(() => {
 const title='Second derivatives, concavity and points of inflection';
 const base=window.QB_EXPLAINERS.lessons.C03.calculator;
 const problem=[['m','g(x)=\\dfrac32x^2-\\dfrac14x^4'],['t','Find the inflection x-values. Classify the stationary point at x = 0.']];
 const steps=base.steps.map((row,i)=>[...row.slice(0,-1),[
  'Graph the second derivative, 3 − 3x².',
  'Use Zero with bounds on either side of the left crossing.',
  'Repeat for the right crossing.',
  'Trace x = 0 and x = 2 to compare the signs.'
 ][i]]);
 window.QB_EXPLAINERS.lessons.C10={
  title,duration: 279.6,board:'pen',audio: {status:'ready', clipDirectory:'audio/c10/', clips:{'C10-01':'C10-01.mp3','C10-02':'C10-02.mp3','C10-03':'C10-03.mp3','C10-04':'C10-04.mp3','C10-05':'C10-05.mp3','C10-07':'C10-07.mp3','C10-08':'C10-08.mp3','C10-09':'C10-09.mp3'}},
  calculator:{...base,steps,replay:base.replay.map(([,key],i)=>[[2.5,2.6,2.8,2.9,3.1,3.2,3.4,4.3,5.2,6.1,6.3,6.4,6.6,6.7,6.9,7.1,7.2,7.4,7.6,7.7,7.9,8,8.2,8.4,8.5,8.7,8.8,9,11,11.1,11.2,11.3,11.7,12.2,13.1][i],key])},
  beats:[
   {id:'C10-01',at:0,voiceEnd:15.8,name:'Both curves rise. Only one gets steeper.',heading:'Rising is not the same as getting steeper.',mark:'HOOK',
    visual:'calc-curvature-rise',diagramEnd:24,lines:[],write:[],
    spoken:'Both curves are going uphill. Follow their tangent lines. The first gets steeper. The second is still rising, but its slope is shrinking. The first derivative tells us the slope. The second derivative tells us how that slope changes.'},
   {id:'C10-02',at:27.5,voiceEnd:51.3,name:'Concavity and the zero trap',heading:'Concavity changes at an inflection.',mark:'METHOD',
    lines:[['m',"f''=(f')'"],['m',"f''>0:\\ \\text{concave up}\\qquad f''<0:\\ \\text{concave down}"],['m',"f(x)=x^4:\\quad f''(x)=12x^2"],['t','At zero the sign does not change.']],write:[[2.5,4.2],[6.7,7.8],[14.5,6.6],[21.1,12]],
    spoken:'Differentiate the slope to get the second derivative. A positive second derivative means the slope is increasing; the graph is concave up. A negative one means concave down. Take x to the fourth. Its second derivative is zero at zero but positive on both sides. The curve remains concave up, so that zero is not an inflection.'},
   {id:'C10-03',at:64.1,voiceEnd:86.5,name:'Differentiate the product twice',heading:'Use the product rule again.',mark:'WORKED EXAMPLE',
    lines:[['m','f(x)=xe^{-x}'],['m',"f'(x)=e^{-x}(1-x)"],['m',"f''(x)=-e^{-x}(1-x)-e^{-x}"],['m',"f''(x)=e^{-x}(x-2)"]],write:[[2.5,4.8],[7.3,6.6],[13.9,8.4],[22.3,10]],
    spoken:'Multiply x by e to the negative x. The first derivative is the exponential times one minus x. For the second derivative, differentiate one factor at a time again. The exponential gives negative itself, and one minus x gives negative one. Factor the exponential. The remaining factor is x minus two.'},
   {id:'C10-04',at:99.9,voiceEnd:122.1,name:'Make the sign change visible',heading:'The exponential is always positive.',mark:'WORKED EXAMPLE',
    visual:'calc-curvature-switch',diagramEnd:22,
    lines:[['m',"f''(x)=e^{-x}(x-2)"],['m',"x<2:\\ f''(x)<0\\qquad x>2:\\ f''(x)>0"],['m',"\\text{Point of inflection: } (2,2e^{-2})"]],write:[[2.5,5.2],[7.7,8.7],[16.4,11]],
    spoken:'The exponential is never zero and never negative. That leaves x minus two to control the sign. Before two, the graph is concave down. After two, it is concave up. It changes concavity through two. Substituting two in the original function gives the height two times e to the negative two.'},
   {id:'C10-05',at:130.8,voiceEnd:147.6,name:'Your turn: find inflections and classify a stationary point',heading:'These are two different tests.',mark:'YOUR TURN',
    lines:problem,write:[[2.5,6],[8.5,11]],
    spoken:'Try three halves x squared minus one quarter x to the fourth. Find the x-coordinates of its inflection points. Then classify the stationary point at zero. Use the first derivative to confirm it is stationary before using the second derivative.'},
   {id:'C10-06',at:153.8,voiceEnd:153.8,name:'Think',heading:'Use each derivative for the right job.',mark:'PAUSE & SOLVE',
    lines:problem,write:[[0,1],[0,1]],hint:'The second derivative is 3 minus 3x squared. Test both sides of each zero.',challenge:true,spoken:''},
   {id:'C10-07',at:197.8,voiceEnd:223.5,name:'Reveal: inflection versus local minimum',heading:'A minimum is not an inflection.',mark:'SOLUTION',
    lines:[['m',"g'(x)=3x-x^3,\\quad g'(0)=0"],['m',"g''(x)=3(1-x^2)"],['m',"\\text{Concavity: down, up, down across }x=-1,\\ 1"],['m',"g''(0)=3>0\\quad\\Longrightarrow\\quad\\text{local minimum}"]],write:[[2.5,6],[8.5,5.4],[13.9,7.2],[21.1,11]],
    spoken:'The first derivative confirms zero is stationary. Next, three times one minus x squared is the second derivative. Outside negative one and one, it is negative; between them, it is positive. Both zeros change the concavity. At the stationary point zero, the second derivative is positive, so that point is a local minimum. The two inflections are elsewhere.'},
   {id:'C10-08',at:233.4,voiceEnd:258.5,name:'TI-Nspire: locate second-derivative crossings',heading:'Graph the second derivative and test the sign.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[["m","g''(0)=3"],["m","g''(2)=-9"]],write:[[11.5,2.4],[13.9,4]],
    spoken:'Graph three minus three x squared. Open Analyze Graph, then Zero, and bracket each crossing separately. The roots are negative one and one. Trace at zero and at two. Their opposite signs verify the right-hand change. By symmetry, x equals negative two has the same negative value. Confirm the sign change rather than stopping at the roots.'},
   {id:'C10-09',at:262,voiceEnd:276.1,name:'Recap',heading:'Check slope, then how slope changes.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'For an inflection, check that concavity changes. At a stationary point, a positive second derivative gives a local minimum, and a negative one gives a local maximum. Zero on its own tells you neither.'}
  ]};
})();
