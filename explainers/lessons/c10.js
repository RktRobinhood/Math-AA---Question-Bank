(() => {
 const title='Second derivatives, concavity and points of inflection';
 const base=window.QB_EXPLAINERS.lessons.C03.calculator;
 const problem=[['m','h(x)=(x-1)^3+1'],['t','Find the inflection point. Is it stationary?']];
 const steps=base.steps.map((row,i)=>[...row.slice(0,-1),[
  'Graph the second derivative, 3 − 3x².',
  'Use Zero with bounds on either side of the left crossing.',
  'Repeat for the right crossing.',
  'Trace x = 0 and x = 2 to compare the signs.'
 ][i]]);
 window.QB_EXPLAINERS.lessons.C10={
  title,duration: 255.2,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/c10/', clips:{'C10-01':'C10-01.mp3','C10-02':'C10-02.mp3','C10-11':'C10-11.mp3','C10-12':'C10-12.mp3','C10-13':'C10-13.mp3','C10-14':'C10-14.mp3','C10-08':'C10-08.mp3','C10-15':'C10-15.mp3'}},
  calculator:{...base,steps,replay:base.replay.map(([,key],i)=>[[2.5,2.6,2.8,2.9,3.1,3.2,3.4,4.3,5.2,6.1,6.3,6.4,6.6,6.7,6.9,7.1,7.2,7.4,7.6,7.7,7.9,8,8.2,8.4,8.5,8.7,8.8,9,11,11.1,11.2,11.3,11.7,12.2,13.1][i],key])},
  beats:[
   {id:'C10-01',at:0,voiceEnd:15.8,name:'Watch the slope change',heading:'Rising is not the same as getting steeper.',mark:'HOOK',
    visual:'calc-curvature-rise',diagramEnd:24,lines:[],write:[],
    spoken:'Both curves are going uphill. Follow their tangent lines. The first gets steeper. The second is still rising, but its slope is shrinking. The first derivative tells us the slope. The second derivative tells us how that slope changes.'},
   {id:'C10-02',at:27.5,voiceEnd:51.3,name:'When a zero is not an inflection',heading:'Zero alone is not enough.',mark:'COUNTEREXAMPLE',
    visual:'calc-curvature-flat',diagramEnd:23,
    lines:[['m',"f(x)=x^4\\quad\\Longrightarrow\\quad f''(x)=12x^2"],['m',"f''(-1)=12,\\quad f''(0)=0"],['m',"f''(1)=12"],['t','Concave up on both sides.']],write:[[2.5,8],[10.5,6],[16.5,4],[20.5,5]],
    spoken:'Differentiate the slope to get the second derivative. A positive second derivative means the slope is increasing; the graph is concave up. A negative one means concave down. Take x to the fourth. Its second derivative is zero at zero but positive on both sides. The curve remains concave up, so that zero is not an inflection.'},
   {id:'C10-11',at:56.5,voiceEnd:80.3,name:'Test three places on one graph',heading:'What changes across this curve?',mark:'WORKED EXAMPLE',
    visual:'calc-curvature-main',diagramEnd:23,
    lines:[['m',"g(x)=\\dfrac{3}{2}x^2-\\dfrac{1}{4}x^4"],['m',"g''(x)=3(1-x^2)"],['m',"g''(-2)=-9,\\quad g''(0)=3"],['m',"g''(2)=-9"]],write:[[2.5,4.2],[6.7,5],[12.1,5.4],[17.5,4]],
    spoken:'Now look at a curve that really does change concavity. Its second derivative is three times one minus x squared. The possible switch points are negative one and one. Test a point in each interval: negative two, zero, and two. The signs go negative, positive, negative. The graph bends down, up, then down.'},
   {id:'C10-12',at:83.8,voiceEnd:106.4,name:'Find and classify the inflections',heading:'Find the bend. Then check the slope.',mark:'WORKED EXAMPLE',
    visual:'calc-curvature-classify',diagramEnd:23,
    lines:[['m',"g''(x)=0\\quad\\Longrightarrow\\quad x=\\pm1"],['m',"\\left(-1,\\dfrac{5}{4}\\right),\\quad\\left(1,\\dfrac{5}{4}\\right)"],['m',"g'(x)=3x-x^3"],['m',"g'(-1)=-2,\\quad g'(1)=2"]],write:[[2.5,4.2],[6.7,4.8],[11.5,2.5],[14,7]],
    spoken:'We know both candidates are genuine inflections because the sign changes at each. Use the original function for their heights: five quarters at both. Now ask a different question about those same points. The tangent slopes are negative two and positive two. Neither tangent is horizontal, so these are non-stationary points of inflection.'},
   {id:'C10-13',at:110.3,voiceEnd:124.8,name:'Your turn: find a stationary inflection',heading:'What if the tangent is flat?',mark:'YOUR TURN',
    lines:problem,write:[[2.5,4.2],[6.7,7]],
    spoken:'Try a shifted cubic: x minus one, cubed, plus one. Find the coordinates where the graph changes concavity. Then check whether the tangent there is horizontal. Which derivative answers each question?'},
   {id:'C10-06',at:128.3,voiceEnd:128.3,name:'Think',heading:'Check the two sides.',mark:'PAUSE & SOLVE',
    lines:problem,write:[[0,1],[0,1]],hint:'The second derivative is six times x minus one. Compare its sign to the left and right of x = 1. Then check the first derivative at x = 1.',challenge:true,spoken:''},
   {id:'C10-14',at:170.3,voiceEnd:194.3,name:'Reveal: change of bend with a flat tangent',heading:'Same change of bend. This time the slope is zero.',mark:'SOLUTION',
    visual:'calc-curvature-stationary',diagramEnd:22,
    lines:[['m',"h''(x)=6(x-1)"],['m',"h''(0)=-6,\\quad h''(2)=6"],['m',"h'(1)=0,\\quad h(1)=1"],['t','Stationary inflection at (1, 1).']],write:[[2.5,3.6],[6.1,4.5],[10.6,6],[17.2,8]],
    spoken:'The second derivative is negative at zero and positive at two, so concavity changes at one. Use the original function to get the height: one. The first derivative is three times x minus one squared, so at one the slope is zero. This time the tangent is horizontal and the concavity changes. That makes this one a stationary inflection.'},
   {id:'C10-08',at:199,voiceEnd:224.1,name:'Check the worked example on the TI-Nspire',heading:'Check our first graph with the second derivative.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[["m","g''(0)=3"],["m","g''(2)=-9"]],write:[[11.5,2.4],[13.9,4]],
    spoken:'Graph three minus three x squared. Open Analyze Graph, then Zero, and bracket each crossing separately. The roots are negative one and one. Trace at zero and at two. Their opposite signs verify the right-hand change. By symmetry, x equals negative two has the same negative value. Confirm the sign change rather than stopping at the roots.'},
   {id:'C10-15',at:227.6,voiceEnd:246.6,name:'Recap: two separate questions',heading:'Change of bend first. Slope second.',mark:'RECAP',
    lines:[['t','Does concavity change?'],['m',"f'(a)=0:\\ \\text{stationary}"],['m',"f'(a)\\ne0:\\ \\text{non-stationary}"]],write:[[2.5,6],[10.9,5.2],[16.1,8]],
    spoken:'First check both sides: does the graph change concavity? A zero of the second derivative is a candidate, not an answer. Once you know it is an inflection, check the first derivative there. A horizontal tangent makes it stationary. A nonzero slope makes it non-stationary.'}
  ]};
})();
