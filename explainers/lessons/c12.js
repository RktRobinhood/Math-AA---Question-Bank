(() => {
 const title='Integration by inspection and substitution';
 const prompt=[['m','\\displaystyle\\int 4x\\cos(2x^2-1)\\,\\mathrm dx'],['t','Find the antiderivative, then check it by differentiating.']];
 const keys=['menu','6','6','0','enter','0','dot','5','enter'];
 window.QB_EXPLAINERS.lessons.C12={
  title,duration: 297.2,board:'pen',audio: {status:'ready', clipDirectory:'audio/c12/', clips:{'C12-01':'C12-01.mp3','C12-02':'C12-02.mp3','C12-03':'C12-03.mp3','C12-04':'C12-04.mp3','C12-05':'C12-05.mp3','C12-06':'C12-06.mp3','C12-08':'C12-08.mp3','C12-09':'C12-09.mp3','C12-10':'C12-10.mp3'}},
  calculator:{kind:'density-integral',expr:'(2x+1)(x^2+x+2)',bounds:[0,.5],
   replay:keys.map((key,i)=>[[2.5,3.5,4.4,6,6.4,6.8,7.2,7.7,8.1][i],key]),
   steps:[['Menu','6','6','With the integrand plotted, choose Analyze Graph, then Integral.'],
    ['0','Enter','Set the lower x bound.'],
    ['0','.','5','Enter','Set the upper x bound and read the numerical check.']]},
  beats:[
   {id:'C12-01',at:0,voiceEnd:19.6,name:'Unpack the reverse chain rule',heading:'Rename the inside expression.',mark:'HOOK',
    visual:'calc-substitution-rename',diagramEnd:25,lines:[],write:[],
    spoken:'Differentiating a function inside another function gives two pieces: the outside derivative and the inside derivative. Integration can run that move backwards. If the inside expression and its derivative are both present, rename the inside expression u and look for a simpler integral.'},
   {id:'C12-02',at:28.5,voiceEnd:51,name:'Recognize standard antiderivatives',heading:'Check: does it differentiate back?',mark:'RECOGNIZE',
    lines:[['m','\\int\\sin x\\,\\mathrm dx=-\\cos x+C'],['m','\\int\\cos x\\,\\mathrm dx=\\sin x+C'],['m','\\int e^x\\,\\mathrm dx=e^x+C'],['m','\\int\\dfrac{1}{x}\\,\\mathrm dx=\\ln|x|+C']],
    write:[[2.5,5.4],[7.9,5.4],[13.3,5.4],[18.7,10]],
    spoken:'The antiderivative of sine is negative cosine. Check the sign by differentiating it. Cosine integrates to sine, and e to the x integrates to itself. For one over x the answer is the natural log of absolute x, on an interval that stays on one side of zero. Each indefinite integral has a constant.'},
   {id:'C12-03',at:60.7,voiceEnd:83.1,name:'Match the inside derivative and its multiplier',heading:'Divide by the inside coefficient, not the outside power.',mark:'INSPECT',
    lines:[['m','u=g(x),\\qquad \\mathrm du=g\'(x)\\,\\mathrm dx'],['m','\\int\\cos(3x+2)\\,\\mathrm dx=\\tfrac13\\sin(3x+2)+C'],['m','\\tfrac13\\cdot3\\cos(3x+2)=\\cos(3x+2)']],
    write:[[2.5,6.6],[9.1,10.7],[19.8,11]],
    spoken:'The differential d u is the inside derivative times d x. If the inside of cosine is three x plus two, differentiation brings out a three. Include one third in the antiderivative to cancel it. You can spot that by inspection or write the substitution explicitly. The same chain-rule check works either way.'},
   {id:'C12-04',at:95,voiceEnd:119.4,name:'Worked example: replace the variable and the bounds',heading:'When the variable changes, the bounds change too.',mark:'WORKED EXAMPLE',
    lines:[['m','I=\\displaystyle\\int_0^{1/2}(2x+1)(x^2+x+2)\\,\\mathrm dx'],['m','u=x^2+x+2,\\quad \\mathrm du=(2x+1)\\,\\mathrm dx'],['m','x=0\\Rightarrow u=2'],['m','x=\\tfrac12\\Rightarrow u=\\tfrac{11}{4}']],
    write:[[2.5,6.1],[8.6,8.2],[16.8,5.4],[22.2,9]],
    spoken:'Take the definite integral of two x plus one times x squared plus x plus two, from zero to one half. Set u to x squared plus x plus two. Two x plus one times d x is exactly d u. The new lower bound is two. Substituting one half gives one quarter plus one half plus two, or eleven quarters.'},
   {id:'C12-05',at:129.7,voiceEnd:150.8,name:'Worked example: evaluate in the new variable',heading:'Use u all the way through.',mark:'WORKED EXAMPLE',
    lines:[['m','I=\\displaystyle\\int_2^{11/4}u\\,\\mathrm du'],['m','I=\\left[\\dfrac{u^2}{2}\\right]_2^{11/4}'],['m','I=\\dfrac{121}{32}-2=\\dfrac{57}{32}']],
    write:[[3.7,5.4],[9.1,6.8],[15.9,11]],
    spoken:'All the x terms and the old limits are gone. The integral is now u d u between two and eleven quarters. Its antiderivative is u squared over two. Subtract the value at two from the value at eleven quarters: one hundred and twenty-one over thirty-two minus two is fifty-seven over thirty-two.'},
   {id:'C12-09',at:160.1,voiceEnd:183.0,name:'TI-Nspire: check the value numerically',heading:'Use the decimal to check your exact answer.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','\\dfrac{57}{32}=1.78125']],write:[[8.1,9]],
    spoken:'Graph the original integrand. Use Analyze Graph, then Integral. Enter zero and one half. The calculator gives one point seven eight one two five, which agrees with fifty-seven over thirty-two. The decimal checks the value. If you are asked for an exact answer or for substitution, still show the algebra.'},
   {id:'C12-06',at:186.5,voiceEnd:200.7,name:'Your turn: choose a substitution',heading:'What is hiding inside cosine?',mark:'YOUR TURN',lines:prompt,write:[[2.5,5.4],[7.9,11]],
    spoken:'Now try the indefinite integral of four x times cosine of two x squared minus one. Decide what to call u. Is its derivative already in the question? When you have your answer, differentiate it to check.'},
   {id:'C12-07',at:208.9,voiceEnd:208.9,name:'Think',heading:'Look for the derivative of the inside.',mark:'PAUSE & SOLVE',lines:prompt,write:[[0,1],[0,1]],hint:'The derivative of 2x² − 1 is 4x. Once you change variables, the remaining integral is cosine u.',challenge:true,spoken:''},
   {id:'C12-08',at:250.9,voiceEnd:273.8,name:'Reveal and differentiate back',heading:'Return to x for an indefinite integral.',mark:'SOLUTION',
    lines:[['m','u=2x^2-1,\\quad \\mathrm du=4x\\,\\mathrm dx'],['m','\\int\\cos u\\,\\mathrm du=\\sin u+C'],['m','\\sin(2x^2-1)+C'],['m','\\dfrac{\\mathrm d}{\\mathrm dx}\\big[\\sin(2x^2-1)+C\\big]=4x\\cos(2x^2-1)']],
    write:[[2.5,4.2],[6.7,4.9],[11.6,4.8],[16.4,9]],
    spoken:'Set u to two x squared minus one, so d u is four x d x. The remaining integral is cosine u, which gives sine u plus C. Change back to x. Differentiating gives cosine of the same inside, times four x. That recovers the original integrand, so you know the answer works.'},
   {id:'C12-10',at:279.8,voiceEnd:293.7,name:'Recap the four checks',heading:'Inside, derivative, bounds, check.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Choose the inside expression. Match its derivative, including any constant factor. Keep the limits in the same variable as the integrand. For an indefinite integral, differentiate the answer to check it.'}
  ]};
})();
