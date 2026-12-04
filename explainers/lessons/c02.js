(() => {
 const keys=['6','mul','2','square','minus','6','minus','3','div','2','square','enter'];
 window.QB_EXPLAINERS.lessons.C02={
  title:'The power rule: differentiating polynomial expressions',duration: 239.9,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/c02/', clips:{'C02-01':'C02-01.mp3','C02-02':'C02-02.mp3','C02-03':'C02-03.mp3','C02-04':'C02-04.mp3','C02-06':'C02-06.mp3','C02-07':'C02-07.mp3','C02-08':'C02-08.mp3'}},
  calculator:{replay:keys.map((key,i)=>[[3.2,3.6,4,4.4,4.8,5.5,6,6.7,7.2,8.2,8.5,9.6][i],key]),expr:'6*2^2-6-3/2^2',
   steps:[['6','×','2','x²','Start with six times two squared.'],['−','6','−','3','÷','2','x²','Subtract six, then subtract three divided by two squared.'],['Enter','This checks one value, not the whole derivative.']],
   path:'../calculator-skills/number-entry/index.html?mode=try&expr=6*%282*2%29-6-3%2F%282*2%29&sf=4'},
  beats:[
   {id:'C02-01',at:0,voiceEnd:16.9,name:'The exponent moves, then drops by one',heading:'Bring it down. Take one away.',mark:'HOOK',
    visual:'calc-power-drop',diagramEnd:24,lines:[],write:[],
    spoken:'A big expression can look like a lot of differentiation. Often it’s one little move, repeated. Watch the four on x to the fourth become a multiplier. The exponent left behind is one smaller. The trick is knowing what counts as a term before you start.'},
   {id:'C02-02',at:27.5,voiceEnd:55.5,name:'Differentiate term by term',heading:'Start with the powers and constants.',mark:'METHOD',
    lines:[['m','\\dfrac{\\mathrm d}{\\mathrm dx}x^n=nx^{n-1}'],['m','\\dfrac{\\mathrm d}{\\mathrm dx}c=0'],['m','\\dfrac{\\mathrm d}{\\mathrm dx}(af+bg)=af\\prime+bg\\prime']],write:[[2.5,7.8],[10.3,6],[16.3,14]],
    spoken:'For a nonzero integer power, multiply by the exponent, then reduce the exponent by one. Keep any multiplier the term already has. A constant has gradient zero. For a sum or difference, differentiate the terms separately. Negative integer powers obey the same rule wherever defined. Rewrite a variable in a denominator as a negative power first, and remember that zero is still excluded.'},
   {id:'C02-03',at:61.3,voiceEnd:91,name:'Rewrite the reciprocal term first',heading:'Negative powers follow the same rule.',mark:'WORKED EXAMPLE',
    lines:[['m','f(x)=\\dfrac{3}{x^2}+4x^3-5x,\\quad x\\ne0'],['m','f(x)=3x^{-2}+4x^3-5x'],['m','f\\prime(x)=-6x^{-3}+12x^2-5'],['m','f\\prime(x)=-\\dfrac{6}{x^3}+12x^2-5']],write:[[2.5,5.4],[7.9,6],[13.9,9.1],[23,10]],
    spoken:'Three over x squared is three x to the negative two. Multiply three by negative two, then reduce negative two by one to get negative three. The first derivative term is negative six x to the negative three. Four x cubed becomes twelve x squared. Negative five x becomes negative five. We can write the negative power as a reciprocal again. Nothing here makes x equals zero valid.'},
   {id:'C02-04',at:97.8,voiceEnd:112.6,name:'Your turn: divide before differentiating',heading:'One fraction, three terms.',mark:'YOUR TURN',
    lines:[['m','g(x)=\\dfrac{2x^4-6x^2+3}{x},\\quad x\\ne0'],['m','g\\prime(x)=\\,?']],write:[[2.5,6],[8.5,6]],
    spoken:'Differentiate two x to the fourth, minus six x squared, plus three, all over x. Before you differentiate, divide every numerator term by x. Pay special attention to what the three becomes.'},
   {id:'C02-05',at:116.1,voiceEnd:116.1,name:'Think',heading:'Divide each term by x.',mark:'PAUSE & SOLVE',
    lines:[['m','g(x)=\\dfrac{2x^4-6x^2+3}{x},\\quad x\\ne0'],['m','g\\prime(x)=\\,?']],write:[[0,1],[0,1]],
    hint:'The three becomes 3 over x. Rewrite that as a power before differentiating.',challenge:true,spoken:''},
   {id:'C02-06',at:161.1,voiceEnd:188.6,name:'Keep the original domain',heading:'Simplifying first did the work.',mark:'SOLUTION',
    lines:[['m','g(x)=2x^3-6x+3x^{-1}'],['m','g\\prime(x)=6x^2-6-3x^{-2}'],['m','g\\prime(x)=6x^2-6-\\dfrac{3}{x^2},\\quad x\\ne0']],write:[[2.5,6.6],[9.1,7.2],[16.3,11]],
    spoken:'Divide the three terms to get two x cubed, minus six x, plus three x to the negative one. Differentiate term by term to get six x squared, minus six, minus three x to the negative two. Written as a fraction, the last term is negative three over x squared. Zero is still outside the domain. Simplifying first made this a power-rule question.'},
   {id:'C02-07',at:192.1,voiceEnd:219.1,name:'TI-Nspire: check one slope at x = 2',heading:'Seventeen point two five is one slope.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','g\\prime(2)=6(2)^2-6-\\dfrac{3}{2^2}=17.25']],write:[[9.6,12]],
    spoken:'Check your derivative at two. Type six times two squared, minus six, minus three divided by two squared. The result is seventeen point two five. To check it independently on a TI-Nspire, use n Derivative on the original g at x equals two. A numerical derivative gives a slope at one point. It doesn’t replace the expression you just found.'},
   {id:'C02-08',at:222.6,voiceEnd:236.4,name:'Rewrite, differentiate, then simplify',heading:'Rewrite. Differentiate. Simplify.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Rewrite first, differentiate each term, and simplify last. Preserve the original domain. A negative exponent follows the same integer power rule. Just check the sign again before moving on.'}
  ]};
})();
