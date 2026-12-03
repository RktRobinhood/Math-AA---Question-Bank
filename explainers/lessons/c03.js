(() => {
 const groups=[
  [['3','minus','3','x','square','enter'],'Graph the derivative, 3 − 3x².'],
  [['menu','6','1',...Array(4).fill('left'),'enter',...Array(4).fill('right'),'enter'],'Bracket the left crossing by placing bounds on either side.'],
  [['menu','6','1','enter',...Array(4).fill('right'),'enter'],'Repeat for the right crossing.'],
  [['menu','5','1','0','enter','2','enter'],'Trace two x-values. Compare the signs of the y-values.']
 ];
 const labels={minus:'−',x:'X',square:'x²',enter:'Enter',menu:'Menu',left:'←',right:'→'};
 window.QB_EXPLAINERS.lessons.C03={
  title:'Increasing and decreasing functions from derivative signs',duration:315,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/c03/',clips:{}},
  calculator:{kind:'derivative-signs',replay:groups.flatMap(([keys])=>keys).map((key,i)=>[2+i*.9,key]),
   steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/zeros/index.html?mode=try&expr=3-3x%5E2'},
  beats:[
   {id:'C03-01',at:0,voiceEnd:26,name:'The derivative tells you which way the curve moves',heading:'Flat for a moment. What happens next?',mark:'HOOK',
    visual:'calc-sign-flat',diagramEnd:23,lines:[],write:[],
    spoken:'A cyclist can crest a hill and head down. They can also roll through a brief flat spot and carry on uphill. Both moments have zero slope. Look just to the left and just to the right. It’s the signs there, not the zero on its own, that tell you what happened.'},
   {id:'C03-02',at:32,voiceEnd:72,name:'Find the boundaries and test between them',heading:'Roots split the line. Signs do the work.',mark:'METHOD',
    lines:[['m','f\\prime(x)>0\\colon\\ \\text{increasing}'],['m','f\\prime(x)<0\\colon\\ \\text{decreasing}'],['t','Split at zeros, undefined points and domain cuts.']],write:[[2,9],[13,10],[25,14]],
    spoken:'If the derivative is positive throughout an interval, the function is increasing there. If it’s negative, the function is decreasing. An isolated zero can sit inside a strictly increasing interval. To build a sign chart, find the derivative and its zeros. Split at places where the derivative is undefined and at domain boundaries too. Test between the cuts, not at a zero.'},
   {id:'C03-03',at:83,voiceEnd:130,name:'Read plus, minus, plus',heading:'Test one point in each interval.',mark:'WORKED EXAMPLE',
    visual:'calc-sign-worked',diagramEnd:43,
    lines:[['m','f(x)=x^3-6x^2+9x+2'],['m','f\\prime(x)=3(x-1)(x-3)'],['m','\\text{Increasing: }(-\\infty,1),\\;(3,\\infty)'],['m','\\text{Decreasing: }(1,3)']],write:[[2,9],[12,11],[26,12],[39,9]],
    spoken:'Differentiate x cubed minus six x squared plus nine x plus two. It factors as three times x minus one times x minus three. So one and three split the number line. At zero the signs multiply to a positive. Try two: the signs differ, making a negative. At four both factors are positive. Now read the curve: up, down, up. Write the intervals, not just the two boundary numbers.'},
   {id:'C03-04',at:140,voiceEnd:162,name:'Your turn: find the intervals',heading:'Where does this curve climb?',mark:'YOUR TURN',
    lines:[['m','g(x)=-x^3+3x'],['t','Find the intervals of increase and decrease.']],write:[[1,8],[10,10]],
    spoken:'Try negative x cubed plus three x. Find where the function increases and decreases. Start by differentiating, then find the zeros of that new expression. You can reason from its factors or sketch the derivative.'},
   {id:'C03-05',at:165,voiceEnd:165,name:'Think',heading:'Get the boundaries before testing signs.',mark:'PAUSE & SOLVE',
    lines:[['m','g(x)=-x^3+3x'],['t','Find the intervals of increase and decrease.']],write:[[0,1],[0,1]],
    hint:'Factor the derivative as 3 times (1 minus x squared).',challenge:true,spoken:''},
   {id:'C03-06',at:205,voiceEnd:242,name:'Read minus, plus, minus',heading:'Positive between the roots this time.',mark:'SOLUTION',
    visual:'calc-sign-solved',diagramEnd:31,
    lines:[['m','g\\prime(x)=3(1-x^2),\\quad x=\\pm1\\text{ at zeros}'],['m','\\text{Increasing: }(-1,1)'],['m','\\text{Decreasing: }(-\\infty,-1),\\;(1,\\infty)']],write:[[2,12],[16,8],[25,11]],
    spoken:'The derivative is three times one minus x squared. Its zeros are negative one and one. Between them, x squared is less than one, so the derivative is positive; x equals zero confirms it. Outside those roots, x squared is bigger than one and the derivative is negative. The original curve falls, rises, then falls. Match the sign strip to the changes in the curve.'},
   {id:'C03-07',at:253,voiceEnd:287,name:'TI-Nspire: locate roots and trace signs',heading:'Graph the derivative, not the original.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','g\\prime(0)=3,\\qquad g\\prime(2)=-9']],write:[[30,8]],
    spoken:'Plot three minus three x squared. Open Analyze Graph, then Zero. Bracket the crossings separately so each pair of bounds contains one crossing. You get negative one and one. Then use Graph Trace. At zero, the y-value is three. At two, it’s negative nine. Those are signs of the derivative, telling us how the original curve moves. Use the given domain when setting the graph window.'},
   {id:'C03-08',at:295,voiceEnd:310,name:'Give intervals, not a list of zeros',heading:'Find the cuts. Test. State the intervals.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'The boundary values split the domain; they aren’t the final answer. Test the derivative between them and write the intervals where the original function rises or falls.'}
  ]};
})();
