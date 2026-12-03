(() => {
 const groups=[
  [['menu','6','3'],'Open Analyze Graph → Maximum on the area graph.'],
  [['left','left','enter','right','right','right','right','enter'],'Bracket the peak and read the width and area.']
 ];
 const labels={menu:'Menu',left:'←',right:'→',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.C07={
  title:'Optimization: build a function before differentiating',duration:371,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/c07/',clips:{}},
  calculator:{kind:'stationary-maximum',expr:'20x-x^2',bounds:[0,20],center:10,step:1,view:{x0:0,x1:20,y0:0,y1:110},
   replay:groups.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.65,key]),
   steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/maximum/index.html?mode=try&expr=20x-x%5E2&left=0&right=20'},
  beats:[
   {id:'C07-01',at:0,voiceEnd:26,name:'The same volume can use different amounts of cardboard',heading:'Same contents. Different cardboard.',mark:'HOOK',
    visual:'calc-opt-boxes',diagramEnd:25,lines:[],write:[],
    spoken:'All three boxes hold the same amount. The narrow one is tall, so it needs more cardboard for the sides. The broad one has large top and bottom panels. Somewhere in between is a box that uses less material. Changing the shape changes the area, even when the volume is fixed.'},
   {id:'C07-02',at:33,voiceEnd:65,name:'Choose an objective and use the constraint',heading:'Model first. Differentiate second.',mark:'METHOD',
    lines:[['t','Choose the quantity to maximize or minimize.'],['t','Use the constraint to get one variable and a domain.'],['t','Find the candidate, then justify it and give units.']],write:[[2,9],[13,13],[27,10]],
    spoken:'First decide what the question wants you to make largest or smallest. That is your objective. A constraint, such as fixed volume, gives a way to rewrite the objective using only one variable. State the practical domain. Then differentiate, compare candidates, and answer in the original units.'},
   {id:'C07-03',at:75,voiceEnd:116,name:'Use the volume to eliminate height',heading:'The volume stays at 500.',mark:'WORKED EXAMPLE',
    visual:'calc-opt-net',diagramEnd:34,
    lines:[['m','x^2h=500,\\quad h=\\dfrac{500}{x^2}'],['m','A=2x^2+4xh'],['m','A(x)=2x^2+\\dfrac{2000}{x},\\quad x>0']],write:[[2,11],[15,9],[25,14]],
    spoken:'Use a closed box with square base side x centimetres, height h, and volume five hundred cubic centimetres. The volume is x squared times h, so h is five hundred divided by x squared. Count two square faces and four rectangular sides. Substitute the expression for h to get two x squared plus two thousand over x. A positive width is the physical domain.'},
   {id:'C07-04',at:126,voiceEnd:172,name:'Prove the minimum surface area',heading:'A cube uses the least cardboard.',mark:'WORKED EXAMPLE',
    lines:[['m','A\\prime(x)=4x-\\dfrac{2000}{x^2}=\\dfrac{4(x^3-500)}{x^2}'],['m','x=\\sqrt[3]{500}\\approx7.94\\,\\mathrm{cm},\\quad h=x'],['m','A_{\\min}=6(500)^{2/3}\\approx378\\,\\mathrm{cm}^2']],write:[[2,15],[19,12],[33,13]],
    spoken:'Differentiate to get four x minus two thousand over x squared. Equate it to zero. Since x is positive, multiply by x squared and solve x cubed equals five hundred. That is a width of about seven point nine four centimetres. Before this point the derivative is negative. After it, it is positive, so this is the minimum over positive widths. The height equals the width, and the surface area is about three hundred seventy-eight square centimetres.'},
   {id:'C07-05',at:183,voiceEnd:202,name:'Your turn: fence the largest possible area',heading:'The fence stays at 40 metres.',mark:'YOUR TURN',
    visual:'calc-opt-fence',diagramEnd:15,
    lines:[['m','2x+2y=40,\\qquad A=xy']],write:[[2,10]],
    spoken:'Forty metres of fencing make all four sides of a rectangle. Which dimensions give the largest area? Let x be one side. Use the perimeter to express the other side in terms of x before differentiating.'},
   {id:'C07-06',at:206,voiceEnd:206,name:'Think',heading:'Eliminate one side length.',mark:'PAUSE & SOLVE',
    lines:[['m','2x+2y=40,\\qquad A=xy']],write:[[0,1]],
    hint:'Solve the perimeter equation for y, then substitute that into the area.',challenge:true,spoken:''},
   {id:'C07-07',at:251,voiceEnd:291,name:'Prove the square maximizes the area',heading:'Ten metres by ten metres.',mark:'SOLUTION',
    visual:'calc-opt-square',diagramEnd:27,
    lines:[['m','y=20-x,\\quad A(x)=20x-x^2,\\quad 0<x<20'],['m','A\\prime(x)=20-2x=0\\quad\\Longrightarrow\\quad x=10'],['m','x=y=10\\,\\mathrm m,\\quad A_{\\max}=100\\,\\mathrm m^2']],write:[[2,13],[16,13],[32,11]],
    spoken:'The other side is twenty minus x, so area is twenty x minus x squared. Both lengths have to be positive, which means x is strictly between zero and twenty. The derivative is twenty minus two x. It is positive before ten and negative after ten, so the area is largest there. Both sides are ten metres and the maximum area is one hundred square metres. As either side shrinks to zero, the area also tends to zero.'},
   {id:'C07-08',at:304,voiceEnd:334,name:'TI-Nspire: check the width and area separately',heading:'The two coordinates have different units.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','x=10\\,\\mathrm m,\\quad A(10)=100\\,\\mathrm m^2']],write:[[20,10]],
    spoken:'The graph shows area against the width x, from zero to twenty. Use Analyze Graph, then Maximum. Bracket the peak and read the pair ten, one hundred. The x-coordinate is the width in metres. The y-coordinate is the area in square metres. Show the objective and constraint in your written work.'},
   {id:'C07-09',at:347,voiceEnd:365,name:'State the objective and prove the candidate is best',heading:'One objective. One variable.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Don’t start by differentiating every equation. Decide what you are optimizing, use the constraint to get one variable, then justify why your solution is the best one over the practical domain.'}
  ]};
})();
