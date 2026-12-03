(() => {
 const spans=[
  [['x','power','3','right','minus','4','x','plus','1','enter'],'Plot x³ − 4x + 1 in Graphs.'],
  [['menu','6','5'],'Choose Analyze Graph, then dy/dx.'],
  [['select'],'Select the point at x = 2 and read the tangent gradient.']
 ];
 const labels={x:'X',power:'^',right:'→',minus:'−',plus:'+',enter:'Enter',menu:'Menu',select:'Select'};
 window.QB_EXPLAINERS.lessons.C04={
  title:'Tangents and normals',duration:320,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/c04/',clips:{}},
  calculator:{kind:'derivative-at-point',expression:'x^3-4x+1',center:2,
   view:{x0:.5,x1:3.5,y0:-6,y1:10},replay:spans.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.6,key]),
   steps:spans.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/derivative/index.html?mode=try&expr=x%5E3-4x%2B1&x=2'},
  beats:[
   {id:'C04-01',at:0,voiceEnd:30,name:'Two directions through the same point',heading:'Along the road. Into the wheel.',mark:'HOOK',
    visual:'calc-normal-wheel',diagramEnd:28,lines:[],write:[],
    spoken:'Freeze a bicycle wheel touching the road. At the point of contact, the tangent follows the road. A normal goes through the same point and points towards the centre of the wheel. They meet at a right angle. On a curve, we can get those two directions with a derivative and write down both line equations.'},
   {id:'C04-02',at:38,voiceEnd:74,name:'Find the point, then the gradients',heading:'Same point. Different gradients.',mark:'METHOD',
    lines:[['m','P=(a,f(a)),\\quad m_{\\mathrm T}=f\\prime(a)'],['m','m_{\\mathrm N}=-\\dfrac{1}{m_{\\mathrm T}}\\quad(m_{\\mathrm T}\\ne 0)'],['m','y-f(a)=m(x-a)'],['m','m_{\\mathrm T}=0\\quad\\Longrightarrow\\quad\\text{normal: }x=a']],write:[[2,9],[13,10],[24,9],[34,10]],
    spoken:'At x equals a, the point is a, f of a. The tangent gradient is f prime of a. For a finite, nonzero tangent gradient, the normal gradient is its negative reciprocal. Use the same point in point-gradient form. If the tangent is horizontal, the normal is vertical, x equals a. Don’t try to divide by zero. The derivative gives the gradient, not the whole line equation.'},
   {id:'C04-03',at:86,voiceEnd:130,name:'Find the normal to a cubic',heading:'Start at the point, not at the slope.',mark:'WORKED EXAMPLE',
    visual:'calc-normal-cubic',diagramEnd:35,
    lines:[['m','f(x)=x^3-4x+1,\\quad P=(2,1)'],['m','f\\prime(2)=3(2)^2-4=8'],['m','m_{\\mathrm N}=-\\dfrac18'],['m','y-1=-\\dfrac18(x-2),\\quad y=-\\dfrac{x}{8}+\\dfrac54']],write:[[2,10],[13,10],[25,8],[35,13]],
    spoken:'Find the normal to x cubed minus four x plus one at x equals two. First substitute two into the original function: eight minus eight plus one is one. The point is two, one. Differentiate and substitute two again. Twelve minus four is eight, so the normal gradient is negative one eighth. Substitute the point. Expanding gives negative x over eight plus five quarters.'},
   {id:'C04-04',at:142,voiceEnd:163,name:'Your turn: use a parallel tangent',heading:'The gradients must match.',mark:'YOUR TURN',
    lines:[['m','f(x)=x^2+kx+5,\\quad x=3'],['m','\\text{Tangent parallel to }y=4x-1'],['m','k=\\,?']],write:[[1,7],[9,9],[18,4]],
    spoken:'The tangent to x squared plus k x plus five, at x equals three, is parallel to y equals four x minus one. Find k. Parallel lines have the same gradient, not necessarily the same intercept. Which expression should equal four?'},
   {id:'C04-05',at:168,voiceEnd:168,name:'Think',heading:'Compare gradients, not intercepts.',mark:'PAUSE & SOLVE',
    lines:[['m','f(x)=x^2+kx+5,\\quad x=3'],['m','\\text{Tangent parallel to }y=4x-1'],['m','k=\\,?']],write:[[0,1],[0,1],[0,1]],
    hint:'Differentiate first, then substitute x = 3. Treat k as a constant.',challenge:true,spoken:''},
   {id:'C04-06',at:208,voiceEnd:244,name:'Solve the gradient condition',heading:'Six plus k has to be four.',mark:'SOLUTION',
    lines:[['m','f\\prime(x)=2x+k'],['m','f\\prime(3)=6+k=4'],['m','k=-2']],write:[[2,10],[14,11],[27,10]],
    spoken:'The derivative is two x plus k. At three, that gives six plus k. The given line has gradient four, so six plus k equals four. Therefore k is negative two. We did not need the tangent’s intercept, or even the point’s y-coordinate. For this question, matching the gradients was enough.'},
   {id:'C04-07',at:256,voiceEnd:287,name:'TI-Nspire: check the tangent gradient',heading:'The screen gives the tangent slope.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','m_{\\mathrm T}=8,\\qquad m_{\\mathrm N}=-\\dfrac18']],write:[[23,8]],
    spoken:'Plot the cubic. Open Analyze Graph, choose d y by d x, and select x equals two. The calculator shows eight, the tangent gradient. Take its negative reciprocal for the normal. If you graph the two lines to check the right angle, use equal scales on both axes. Stretching a graph can make perpendicular lines look wrong.'},
   {id:'C04-08',at:300,voiceEnd:315,name:'Know which information the question needs',heading:'Point. Gradient. Equation.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Find the point from the function, and get the tangent gradient from the derivative. Only take the negative reciprocal if you need the normal and the gradient isn’t zero. Write the line equation if the question asks for it.'}
  ]};
})();
