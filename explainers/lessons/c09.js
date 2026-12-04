(() => {
 const title='Chain, product and quotient rules';
 const expression=['lparen','lparen','2','mul','x','plus','3','rparen','power','2','rparen','div','lparen','x','plus','1','rparen'];
 const keys=[...'nderivative','lparen',...expression,'comma','x','eq','0','rparen','enter'];
 const problem=[['m','h(x)=\\dfrac{(2x+3)^2}{x+1},\\quad x\\ne-1'],['t','Find and simplify the derivative.']];
 window.QB_EXPLAINERS.lessons.C09={
  title,duration: 279.2,board:'pen',audio: {status:'ready', clipDirectory:'audio/c09/', clips:{'C09-01':'C09-01.mp3','C09-02':'C09-02.mp3','C09-03':'C09-03.mp3','C09-04':'C09-04.mp3','C09-05':'C09-05.mp3','C09-07':'C09-07.mp3','C09-08':'C09-08.mp3','C09-09':'C09-09.mp3'}},
  calculator:{kind:'numerical-derivative-command',angleMode:'RAD',
   pathByCourse:Object.fromEntries(['aa-sl','aa-hl','ai-hl'].map(course=>[course,'../calculator-skills/numerical-first-derivative/index.html?mode=try&course='+course])),
   replay:keys.map((key,i)=>[[5.7,5.8,6,6.1,6.2,6.3,6.5,6.6,6.7,6.9,7,7.1,7.2,7.4,7.5,7.8,8,8.3,8.5,8.8,9,9.3,9.5,9.8,10,10.3,10.5,10.8,11,11.3,11.5,11.8,12,12.3,12.5][i],key]),
   steps:[['nDerivative(', 'On the Calculator page, start the numerical derivative command.'],
    ['(2x + 3)²','÷','(x + 1)','Enter the original expression and group the entire denominator.'],
    [', x = 0','Enter','At zero the result checks the exact derivative.']]},
  beats:[
   {id:'C09-01',at:0,voiceEnd:17.8,name:'Spot the outer operation',heading:'Which operation happens last?',mark:'HOOK',
    visual:'calc-rule-structure',diagramEnd:25,lines:[],write:[],
    spoken:'A bracket squared, two factors multiplied, and a fraction can look equally busy. Look at the operation that happens last. A function inside another calls for the chain rule. If the last operation is multiplication or division, start with the product or quotient rule.'},
   {id:'C09-02',at:28.5,voiceEnd:50.5,name:'Match each structure to its rule',heading:'Choose the rule before starting the algebra.',mark:'METHOD',
    lines:[['m',"(f\\circ g)'(x)=f'(g(x))\\,g'(x)"],['m',"(uv)'=u'v+uv'"],['m',"\\left(\\dfrac uv\\right)'=\\dfrac{u'v-uv'}{v^2},\\quad v\\ne0"]],
    write:[[2.5,7.8],[10.3,7.2],[17.5,14]],
    spoken:'For the chain rule, take the derivative of the outside, keeping the inside as it is, then multiply by the derivative of the inside. In a product, differentiate one factor at a time and add. For a quotient, start with the derivative of the top times the bottom, subtract the top times the derivative of the bottom, then divide by the bottom squared.'},
   {id:'C09-03',at:63.5,voiceEnd:91.1,name:'Worked example: a product with a chain inside',heading:'The product rule starts it. The chain rule finishes it.',mark:'WORKED EXAMPLE',
    lines:[['m','f(x)=x^3e^{-2x}'],['m',"(x^3)'=3x^2,\\quad(e^{-2x})'=-2e^{-2x}"],['m',"f'(x)=3x^2e^{-2x}-2x^3e^{-2x}"],['m',"f'(x)=x^2e^{-2x}(3-2x)"]],
    write:[[2.5,6],[8.5,9],[17.5,8.4],[25.9,12]],
    spoken:'This is a product: x cubed multiplied by an exponential. Differentiating x cubed gives three x squared. For the exponential, keep the same exponential and multiply by the derivative of negative two x, which is negative two. Now differentiate the first factor and keep the second, then keep the first and differentiate the second. Factor out x squared times the exponential.'},
   {id:'C09-04',at:104.9,voiceEnd:127,name:'Quotient example: do not divide the derivatives',heading:'The subtraction order matters.',mark:'METHOD',
    lines:[['m','q(x)=\\dfrac{\\ln x}{x},\\quad x>0'],['m',"q'(x)=\\dfrac{(\\frac1x)x-(\\ln x)(1)}{x^2}"],['m',"q'(x)=\\dfrac{1-\\ln x}{x^2}"]],
    write:[[2.5,6],[8.5,9],[17.5,12]],
    spoken:'Here the last operation is division. The derivative of the top is one over x, so its contribution after multiplying by the bottom is one. Now subtract the original top times the derivative of the bottom. The denominator is x squared. Dividing the two derivatives would give one over x and miss the entire second term.'},
   {id:'C09-05',at:137.9,voiceEnd:152.9,name:'Your turn: a square inside a quotient',heading:'Start outside, then look inside the numerator.',mark:'YOUR TURN',
    lines:problem,write:[[2.5,7.8],[10.3,10]],
    spoken:'Try the square of two x plus three divided by x plus one. Before calculating, choose the rule for the whole fraction. Then choose the rule for the square in the numerator. The original expression excludes x equals negative one.'},
   {id:'C09-06',at:161.7,voiceEnd:161.7,name:'Think',heading:'What is the derivative of the top?',mark:'PAUSE & SOLVE',
    lines:problem,write:[[0,1],[0,1]],hint:'The inner expression 2x + 3 has derivative 2.',challenge:true,spoken:''},
   {id:'C09-07',at:204.7,voiceEnd:231,name:'Reveal: quotient first, chain inside',heading:'Order the work, then simplify.',mark:'SOLUTION',
    lines:[['m',"u'=4(2x+3),\\quad v'=1"],['m',"h'(x)=\\dfrac{4(2x+3)(x+1)-(2x+3)^2}{(x+1)^2}"],['m',"h'(x)=\\dfrac{(2x+3)(2x+1)}{(x+1)^2},\\quad x\\ne-1"]],
    write:[[2.5,7.7],[10.2,10.2],[20.4,15]],
    spoken:'For the numerator, the outside square supplies two times the bracket, and the inside supplies another two. The derivative of the denominator is one. Substitute into the quotient rule, keeping the subtraction in the correct order. Factor two x plus three from the numerator. The other factor is four times x plus one minus two x plus three in brackets. That simplifies to two x plus one.'},
   {id:'C09-08',at:243.6,voiceEnd:264.2,name:'TI-Nspire: check the slope at zero',heading:'Check one point, not the whole rule.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m',"h'(0)=3"]],write:[[12.5,5]],
    spoken:'At zero, our exact derivative gives three. On the Calculator page, use nDerivative and enter the original quotient, then a comma and x equals zero. The display also gives three. Matching at one point cannot prove a formula, but a mismatch tells you to go back and check your work.'},
   {id:'C09-09',at:267.7,voiceEnd:275.7,name:'Recap',heading:'Find the outer operation first.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Choose the outer rule. Use the chain rule inside where needed. Then simplify and keep the original domain.'}
  ]};
})();
