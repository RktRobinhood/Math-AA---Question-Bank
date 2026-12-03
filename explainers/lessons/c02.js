(() => {
 const keys=['6','mul','2','square','minus','6','minus','3','div','2','square','enter'];
 window.QB_EXPLAINERS.lessons.C02={
  title:'The power rule: differentiating polynomial expressions',duration:328,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/c02/',clips:{}},
  calculator:{replay:keys.map((key,i)=>[2+i*1.35,key]),expr:'6*2^2-6-3/2^2',
   steps:[['6','×','2','x²','Start with six times two squared.'],['−','6','−','3','÷','2','x²','Subtract six, then subtract three divided by two squared.'],['Enter','This checks one value, not the whole derivative.']],
   path:'../calculator-skills/number-entry/index.html?mode=try&expr=6*%282*2%29-6-3%2F%282*2%29&sf=4'},
  beats:[
   {id:'C02-01',at:0,voiceEnd:24,name:'The exponent moves, then drops by one',heading:'Bring it down. Take one away.',mark:'HOOK',
    visual:'calc-power-drop',diagramEnd:24,lines:[],write:[],
    spoken:'A big expression can look like a lot of differentiation. Often it’s one little move, repeated. Watch the four on x to the fourth become a multiplier. The exponent left behind is one smaller. The trick is knowing what counts as a term before you start.'},
   {id:'C02-02',at:31,voiceEnd:75,name:'Differentiate term by term',heading:'Start with the powers and constants.',mark:'METHOD',
    lines:[['m','\\dfrac{\\mathrm d}{\\mathrm dx}x^n=nx^{n-1}'],['m','\\dfrac{\\mathrm d}{\\mathrm dx}c=0'],['m','\\dfrac{\\mathrm d}{\\mathrm dx}(af+bg)=af\\prime+bg\\prime']],write:[[2,13],[17,10],[30,14]],
    spoken:'For a nonzero integer power, multiply by the exponent, then reduce the exponent by one. Keep any multiplier the term already has. A constant has gradient zero. For a sum or difference, differentiate the terms separately. Negative integer powers obey the same rule wherever defined. Rewrite a variable in a denominator as a negative power first, and remember that zero is still excluded.'},
   {id:'C02-03',at:88,voiceEnd:129,name:'Rewrite the reciprocal term first',heading:'Negative powers follow the same rule.',mark:'WORKED EXAMPLE',
    lines:[['m','f(x)=\\dfrac{3}{x^2}+4x^3-5x,\\quad x\\ne0'],['m','f(x)=3x^{-2}+4x^3-5x'],['m','f\\prime(x)=-6x^{-3}+12x^2-5'],['m','f\\prime(x)=-\\dfrac{6}{x^3}+12x^2-5']],write:[[2,9],[12,10],[24,11],[37,10]],
    spoken:'Three over x squared is three x to the negative two. Multiply three by negative two, then reduce negative two by one to get negative three. The first derivative term is negative six x to the negative three. Four x cubed becomes twelve x squared. Negative five x becomes negative five. We can write the negative power as a reciprocal again. Nothing here makes x equals zero valid.'},
   {id:'C02-04',at:143,voiceEnd:162,name:'Your turn: divide before differentiating',heading:'One fraction, three terms.',mark:'YOUR TURN',
    lines:[['m','g(x)=\\dfrac{2x^4-6x^2+3}{x},\\quad x\\ne0'],['m','g\\prime(x)=\\,?']],write:[[1,10],[12,6]],
    spoken:'Differentiate two x to the fourth, minus six x squared, plus three, all over x. Before you differentiate, divide every numerator term by x. Pay special attention to what the three becomes.'},
   {id:'C02-05',at:166,voiceEnd:166,name:'Think',heading:'Divide each term by x.',mark:'PAUSE & SOLVE',
    lines:[['m','g(x)=\\dfrac{2x^4-6x^2+3}{x},\\quad x\\ne0'],['m','g\\prime(x)=\\,?']],write:[[0,1],[0,1]],
    hint:'The three becomes 3 over x. Rewrite that as a power before differentiating.',challenge:true,spoken:''},
   {id:'C02-06',at:211,voiceEnd:249,name:'Keep the original domain',heading:'Simplifying first did the work.',mark:'SOLUTION',
    lines:[['m','g(x)=2x^3-6x+3x^{-1}'],['m','g\\prime(x)=6x^2-6-3x^{-2}'],['m','g\\prime(x)=6x^2-6-\\dfrac{3}{x^2},\\quad x\\ne0']],write:[[2,11],[14,12],[29,11]],
    spoken:'Divide the three terms to get two x cubed, minus six x, plus three x to the negative one. Differentiate term by term to get six x squared, minus six, minus three x to the negative two. Written as a fraction, the last term is negative three over x squared. Zero is still outside the domain. Simplifying first made this a power-rule question.'},
   {id:'C02-07',at:259,voiceEnd:292,name:'TI-Nspire: check one slope at x = 2',heading:'Seventeen point two five is one slope.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','g\\prime(2)=6(2)^2-6-\\dfrac{3}{2^2}=17.25']],write:[[19,12]],
    spoken:'Check your derivative at two. Type six times two squared, minus six, minus three divided by two squared. The result is seventeen point two five. To check it independently on a TI-Nspire, use n Derivative on the original g at x equals two. A numerical derivative gives a slope at one point. It doesn’t replace the expression you just found.'},
   {id:'C02-08',at:305,voiceEnd:322,name:'Rewrite, differentiate, then simplify',heading:'Rewrite. Differentiate. Simplify.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Rewrite first, differentiate each term, and simplify last. Preserve the original domain. A negative exponent follows the same integer power rule. Just check the sign again before moving on.'}
  ]};
})();
