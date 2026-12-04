(()=>{
 const T=String.raw;
 window.QB_EXPLAINERS.lessons.P08={title:'Algebraic fractions: factors and common denominators',duration: 225,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/p08/', clips:{'P08-01':'P08-01.mp3','P08-02':'P08-02.mp3','P08-03':'P08-03.mp3','P08-04':'P08-04.mp3','P08-05':'P08-05.mp3','P08-06':'P08-06.mp3','P08-08':'P08-08.mp3','P08-09':'P08-09.mp3'}},beats:[
  {id:'P08-01',at:0,voiceEnd:15.2,name:'Cancel factors, not terms',heading:'The whole numerator must share the factor.',mark:'START HERE',
   write:[[5,4.2],[9.2,9]],lines:[['m',T`\frac{x(x+2)}x=x+2\quad(x\ne0)`],['m',T`\frac{x+2}x=1+\frac2x\quad(x\ne0)`]],spoken:'The same letter appears in both fractions, but they are not the same. In the first fraction, x multiplies the whole numerator. In the second one, only one of the two terms contains x. Only factors can cancel.'},
  {id:'P08-02',at:21.7,voiceEnd:39.1,name:'Record the original restrictions',heading:'Check before you cancel.',mark:'WORKED EXAMPLE',
   write:[[2.5,5.4],[7.9,4.8],[12.7,8]],lines:[['m',T`\frac{x^2-25}{x^2-4x-5}=\frac{(x-5)(x+5)}{(x-5)(x+1)}`],['m',T`x\ne5,\quad x\ne-1`],['m',T`=\frac{x+5}{x+1}\quad(x\ne5,-1)`]],spoken:'Factor the top and the bottom. The original bottom is zero at five and negative one, so list those exclusions first. Cancel the matching x minus five factors. Even though the new fraction can be evaluated at five, the original one cannot.'},
  {id:'P08-03',at:45.9,voiceEnd:70,name:'Subtract with a common denominator',heading:'Keep the second numerator together.',mark:'WORKED EXAMPLE',
   write:[[2.5,5.4],[7.9,9.3],[17.2,10]],lines:[['m',T`\frac2{x+3}-\frac{x-1}{x-2}`],['m',T`=\frac{2(x-2)-(x-1)(x+3)}{(x+3)(x-2)}`],['m',T`=\frac{-x^2-1}{(x+3)(x-2)},\quad x\ne-3,2`]],spoken:'Use x plus three times x minus two as the shared denominator. Multiply the first numerator by x minus two and the second by x plus three. Keep the second product in brackets: you are subtracting all of it. When you expand, the x terms cancel, leaving negative x squared minus one on top.'},
  {id:'P08-04',at:76.6,voiceEnd:92,name:'Multiply then cancel across the product',heading:'Factor before doing extra work.',mark:'MULTIPLY',
   write:[[4.4,6],[10.4,10]],lines:[['m',T`\frac{x^2-4}{x+1}\cdot\frac{x+1}{x-2}`],['m',T`=x+2,\quad x\ne-1,2`]],spoken:'For multiplication, do not find a common denominator. Factor x squared minus four into x minus two times x plus two. Then cancel common factors from the whole product. Keep both original exclusions.'},
  {id:'P08-05',at:100.5,voiceEnd:119.7,name:'Turn division into multiplication',heading:'The divisor cannot be zero.',mark:'DIVIDE',
   write:[[2.5,4.8],[7.3,8.8],[16.1,10]],lines:[['m',T`\frac{x+1}{x-3}\div\frac{x+1}{x+4}`],['m',T`=\frac{x+1}{x-3}\cdot\frac{x+4}{x+1}`],['m',T`=\frac{x+4}{x-3},\quad x\ne3,-4,-1`]],spoken:'To divide, multiply by the reciprocal. The original fractions rule out three and negative four. There is one extra exclusion: the divisor itself cannot be zero. At negative one its numerator is zero. Keep all three exclusions after cancellation.'},
  {id:'P08-06',at:130.1,voiceEnd:142.1,name:'Your turn: find the hidden restriction',heading:'Can x equal four after simplifying?',mark:'YOUR TURN',
   write:[[2.5,9]],lines:[['m',T`\frac{x^2-16}{x^2-5x+4}`]],spoken:'Factor and simplify this fraction. Give the restrictions on x, and decide whether the original expression can be used at four. Look at the original denominator, not only the new one.'},
  {id:'P08-07',at:145.6,voiceEnd:145.6,name:'Think',heading:'How many values must we exclude?',mark:'PAUSE & SOLVE',
   write:[[0,1]],lines:[['m',T`\frac{x^2-16}{x^2-5x+4}`]],hint:'Ask when the original bottom is zero. Its factors have constants with sum −5 and product 4.',challenge:true,spoken:'',
   check:{correct:2,noun:'excluded value',choices:[0,1,2],pass:'Yes. Neither 1 nor 4 belongs to the original domain.',retry:'Factor the original denominator. Count both zero factors, even if one cancels.'}},
  {id:'P08-08',at:182.6,voiceEnd:200,name:'Keep both exclusions',heading:'The cancelled value still stays out.',mark:'SOLUTION',
   write:[[2.5,6.6],[9.1,4.8],[13.9,9]],lines:[['m',T`\frac{(x-4)(x+4)}{(x-4)(x-1)}`],['m',T`x\ne4,\quad x\ne1`],['m',T`=\frac{x+4}{x-1}\quad(x\ne4,1)`]],spoken:'The numerator is a difference of squares. The denominator factors as x minus four times x minus one. Both four and one make the original denominator zero. We can cancel the matching factor, but cannot add four back into the domain.'},
  {id:'P08-09',at:209,voiceEnd:221.5,name:'Read the operation first',heading:'Track what must not be zero.',mark:'KEEP THIS',
   write:[[2.5,8]],lines:[['t','Factor. Record exclusions. Then simplify.']],spoken:'Add and subtract with a common denominator. For multiplication, factor and cancel. For division, turn the second fraction over and remember that the divisor could not be zero in the first place.'}
 ]};
})();
