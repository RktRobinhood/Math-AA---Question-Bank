(() => {
 const groups=[
  [['menu','6','3'],'Open Analyze Graph → Maximum.'],
  [['left','left','enter','right','right','right','right','enter'],'Put one bound on each side of the peak.']
 ];
 const labels={menu:'Menu',left:'←',right:'→',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.C06={
  title:'Stationary points and the first derivative test',duration:334,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/c06/',clips:{}},
  calculator:{kind:'stationary-maximum',expr:'x^3-3x^2',bounds:[-1,3],replay:groups.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.65,key]),
    steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
    path:'../calculator-skills/maximum/index.html?mode=try&expr=x%5E3-3x%5E2&left=-1&right=3'},
  beats:[
   {id:'C06-01',at:0,voiceEnd:32,name:'A flat tangent is not a classification',heading:'Flat happens in three different ways.',mark:'HOOK',
    visual:'calc-stationary-three',diagramEnd:32,lines:[],write:[],
    spoken:'A road is flat for an instant at the top of a hill and again in a valley. It can also flatten out before carrying on uphill. All three are stationary in these sketches: the tangent is horizontal. The clue is what happens on each side. Do the slopes change sign, or do they keep the same sign?'},
   {id:'C06-02',at:40,voiceEnd:79,name:'Find coordinates and read the derivative signs',heading:'A zero gives a candidate, not an answer.',mark:'METHOD',
    lines:[['m','f\\prime(a)=0\\quad\\Longrightarrow\\quad (a,f(a))'],['m','+\\;\\to\\;-\\colon\\ \\text{local maximum}'],['m','-\\;\\to\\;+\\colon\\ \\text{local minimum}'],['t','Closed interval? Compare the endpoints.']],write:[[2,9],[13,9],[24,9],[34,10]],
    spoken:'Solve f prime equals zero, then substitute each x into f to get its height. A change from positive to negative gives a local maximum. Negative to positive gives a local minimum. If the sign stays the same, this isn’t a turning point; it may be a stationary point of inflection. On a closed interval, check the endpoints too: an endpoint can give the absolute maximum or minimum without being stationary.'},
   {id:'C06-03',at:93,voiceEnd:141,name:'Classify two stationary points of a cubic',heading:'Up, down, then up again.',mark:'WORKED EXAMPLE',
    visual:'calc-stationary-cubic',diagramEnd:32,
    lines:[['m','f(x)=x^3-6x^2+9x+2'],['m','f\\prime(x)=3(x-1)(x-3)'],['m','(1,6)\\colon\\ \\text{local maximum}'],['m','(3,2)\\colon\\ \\text{local minimum}']],write:[[2,9],[13,10],[25,10],[37,10]],
    spoken:'Differentiate the cubic. Three x squared minus twelve x plus nine factors into three times x minus one times x minus three. The stationary x-values are one and three. The original function gives six at one and two at three. The derivative signs are positive, negative, positive. So one, six is a local maximum, and three, two is a local minimum.'},
   {id:'C06-04',at:156,voiceEnd:177,name:'Your turn: find a maximum on a closed interval',heading:'Can an endpoint match the peak?',mark:'YOUR TURN',
    lines:[['m','g(x)=x^3-3x^2,\\qquad -1\\leq x\\leq3'],['t','Classify the stationary points and find the absolute maximum.']],write:[[1,9],[12,8]],
    spoken:'Take x cubed minus three x squared, from negative one to three inclusive. Find and classify the stationary points. Then find the absolute maximum and all x-values where it occurs. Don’t leave out the two endpoints.'},
   {id:'C06-05',at:181,voiceEnd:181,name:'Think',heading:'Compare heights, not just slopes.',mark:'PAUSE & SOLVE',
    lines:[['m','g(x)=x^3-3x^2,\\qquad -1\\leq x\\leq3'],['t','Classify the stationary points and find the absolute maximum.']],write:[[0,1],[0,1]],
    hint:'Factor the derivative, test the signs, then substitute four x-values into g.',challenge:true,spoken:''},
   {id:'C06-06',at:226,voiceEnd:269,name:'The endpoint ties with the local peak',heading:'The highest value occurs twice.',mark:'SOLUTION',
    visual:'calc-stationary-endpoints',diagramEnd:37,
    lines:[['m','g\\prime(x)=3x(x-2)'],['m','(0,0)\\colon\\ \\text{local maximum};\\quad (2,-4)\\colon\\ \\text{local minimum}'],['m','g(-1)=-4,\\qquad g(3)=0'],['m','\\text{Absolute maximum }0\\text{ at }x=0,3.']],write:[[2,9],[13,13],[27,10],[38,9]],
    spoken:'The derivative is three x times x minus two. Its zeros are zero and two. The signs go positive, negative, positive: zero, zero is the local maximum, and two, negative four is the local minimum. At the left endpoint the function is negative four. At the right endpoint it is zero. So zero is the absolute maximum, reached both at zero and at three. Three matters even though the slope there isn’t zero.'},
   {id:'C06-07',at:281,voiceEnd:309,name:'TI-Nspire: find the local maximum and remember the endpoints',heading:'The Maximum tool gives a local peak.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','(0,0)\\text{ local};\\qquad g(-1)=-4,\\;g(3)=0']],write:[[21,11]],
    spoken:'With the cubic plotted, choose Analyze Graph, then Maximum. Bracket the peak and read zero, zero. For an absolute maximum, still compare the endpoints. Substitute them into g or read their heights using Graph Trace. The calculator found the local peak. The comparison tells you the final answer on this domain.'},
   {id:'C06-08',at:317,voiceEnd:329,name:'Separate stationary points from closed-interval extrema',heading:'Find. Classify. Compare.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Find stationary points from the derivative. Classify them with changes in its sign. For the absolute answer on a closed interval, compare their heights with both endpoint heights.'}
  ]};
})();
