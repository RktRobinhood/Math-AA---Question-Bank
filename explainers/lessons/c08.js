(() => {
 const title='Derivatives of powers, trig, exponential and log functions';
 const head=[...'nderivative','lparen'];
 const expr=['2',...'sin','lparen','x','rparen','minus','3',...'cos','lparen','x','rparen','plus','4','exp','x','rparen','plus','5','ctrl','exp','x','rparen'];
 const point=['comma','x','eq','1','rparen','enter'];
 const keys=[...head,...expr,...point];
 const tryQuestion=[['m','g(x)=2\\sin x-3\\cos x+4e^x+5\\ln x'],['t','Find the derivative and state the domain of g.']];
 window.QB_EXPLAINERS.lessons.C08={
   title,duration: 248.2,board:'pen',audio: {status:'ready', clipDirectory:'audio/c08/', clips:{'C08-01':'C08-01.mp3','C08-02':'C08-02.mp3','C08-03':'C08-03.mp3','C08-04':'C08-04.mp3','C08-06':'C08-06.mp3','C08-07':'C08-07.mp3','C08-08':'C08-08.mp3'}},
   calculator:{kind:'numerical-derivative-command',angleMode:'RAD',
   pathByCourse:Object.fromEntries(['aa-sl','aa-hl','ai-hl'].map(course=>[course,'../calculator-skills/numerical-first-derivative/index.html?mode=try&course='+course])),
   replay:keys.map((key,i)=>[[2.5,2.7,2.9,3.2,3.4,3.6,3.8,4,4.2,4.5,4.7,4.9,5.1,5.2,5.4,5.5,5.7,5.8,5.9,6.1,6.2,6.3,6.5,6.6,6.8,6.9,7,7.2,7.3,7.5,7.6,7.7,7.9,8,8.2,8.3,8.4,8.6,8.7,8.8,9,9.1,9.3,9.4][i],key]),
    steps:[['nDerivative(', 'Calculator page. Check that the document uses radians.'],
      ['2 sin(x) − 3 cos(x)', 'Enter both trig terms, keeping the negative sign.'],
      ['+ 4eˣ + 5 ln(x)', 'Use the e to the x key; use Ctrl then that key for ln.'],
      [', x = 1','Enter','Evaluate the derivative with respect to x at one.']]},
   beats:[
    {id:'C08-01',at:0,voiceEnd:15.1,name:'Compare three slope patterns',heading:'A wave, a climb and a curve that levels out.',mark:'HOOK',
     visual:'calc-derivative-family',diagramEnd:24,lines:[],write:[],
     spoken:'Look at the blue wave. At its midline it rises fastest; at the top it flattens. Compare the exponential, which gets steeper, with the log, which keeps rising but flattens. Their slopes follow different patterns.'},
    {id:'C08-02',at:27.5,voiceEnd:51.5,name:'Recognise the rule before applying it',heading:'Match the rule to the function.',mark:'METHOD',
     lines:[['m',"(x^n)'=nx^{n-1}"],['m',"(\\sin x)'=\\cos x,\\quad(\\cos x)'=-\\sin x"],['m',"(e^x)'=e^x,\\quad(\\ln x)'=\\dfrac1x\\ (x>0)"],['t','Use radians for the trig rules.']],write:[[2.5,6.1],[8.6,7.8],[16.4,13],[29.9,8]],
     spoken:'The power rule also works for rational powers wherever the derivative exists. Use radians for sine and cosine: sine gives cosine, and cosine gives negative sine. The exponential e to the x keeps its shape. Natural log gives one over x for positive x. Constants multiply through, and sums differentiate term by term.'},
    {id:'C08-03',at:68.9,voiceEnd:95,name:'Rewrite roots and reciprocal powers',heading:'Rewrite before you differentiate.',mark:'WORKED EXAMPLE',
     lines:[['m','f(x)=\\dfrac{2}{x^3}+6\\sqrt{x}-4x,\\quad x>0'],['m','f(x)=2x^{-3}+6x^{1/2}-4x'],['m',"f'(x)=-6x^{-4}+3x^{-1/2}-4"],['m',"f'(x)=-\\dfrac{6}{x^4}+\\dfrac{3}{\\sqrt{x}}-4"]],write:[[2.5,6],[8.5,6.6],[15.1,7.2],[22.3,11]],
     spoken:'On this domain, two over x cubed is two x to the negative three. Six root x is six x to the one half. Differentiate term by term. The reciprocal term is negative six x to the negative four. For the root, multiply by one half and subtract one from the power, so it is three x to the negative one half. To finish, put both negative powers back in the denominator.'},
    {id:'C08-04',at:105.7,voiceEnd:119.3,name:'Your turn: differentiate the four terms',heading:'What happens to the negative cosine?',mark:'YOUR TURN',
     lines:tryQuestion,write:[[2.5,7.2],[9.7,10]],
     spoken:'Now differentiate g. Start with one term at a time: sine, negative cosine, the exponential and the log. Give the simplified derivative and the domain of the original function.'},
    {id:'C08-05',at:128.9,voiceEnd:128.9,name:'Think',heading:'Find the slope rule for each term.',mark:'PAUSE & SOLVE',
     lines:tryQuestion,write:[[0,1],[0,1]],hint:'The coefficient is negative, and the cosine rule supplies a second negative.',challenge:true,spoken:''},
    {id:'C08-06',at:169.9,voiceEnd:195.3,name:'Reveal: the two negatives cancel',heading:'Keep the domain and account for every sign.',mark:'SOLUTION',
     lines:[['m',"(2\\sin x)'=2\\cos x,\\quad(-3\\cos x)'=3\\sin x"],['m',"(4e^x)'=4e^x,\\quad(5\\ln x)'=\\dfrac{5}{x}"],['m',"g'(x)=2\\cos x+3\\sin x+4e^x+\\dfrac5x"],['m','x>0\\quad\\text{(logarithm domain)}']],write:[[2.5,9.4],[11.9,7.2],[19.1,7.2],[26.3,8]],
     spoken:'Two sine x becomes two cosine x. Cosine differentiates to negative sine. Multiply that by negative three and you get positive three sine x. Four e to the x stays the same, and five natural log x becomes five over x. Put the terms back together. The original log requires x to be positive, so that is the domain for the expression.'},
    {id:'C08-07',at:207.7,voiceEnd:228.5,name:'TI-Nspire: check one slope in radians',heading:'Check the value, not just the sign.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
     lines:[['m',"g'(1)\\approx19.4781"]],write:[[9.4,5]],
     spoken:'In radian mode, type nDerivative on the Calculator page. Enter the original expression, a comma, and x equals one. Around nineteen point four seven eight one matches our expression at one. This checks one slope. It does not replace the exact derivative when the question asks for a function.'},
    {id:'C08-08',at:232,voiceEnd:244.7,name:'Recap',heading:'Choose the rule. Track the signs. Keep the domain.',mark:'KEEP THIS',lines:[],write:[],
     spoken:'Roots are powers in disguise. Cosine contributes a minus sign. A calculator can check a slope at one point; your exact derivative describes the slope throughout its domain.'}
   ]};
})();
