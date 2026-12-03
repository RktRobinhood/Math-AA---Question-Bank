(()=>{
 const T=String.raw;
 window.QB_EXPLAINERS.lessons.P07={title:'Four patterns for factoring polynomials',duration:280,board:'pen',
 audio:{status:'pending',clipDirectory:'audio/p07/',clips:{}},beats:[
  {id:'P07-01',at:0,voiceEnd:18,name:'Start with the common factor',heading:'What is in every term?',mark:'START HERE',
   write:[[2,9]],lines:[['m',T`8x^3-18x=2x(4x^2-9)`]],spoken:'Factoring turns a sum or difference into a product. In eight x cubed minus eighteen x, both terms contain two x, so write it outside. Divide each term by two x to see what belongs inside the brackets.'},
  {id:'P07-02',at:23,voiceEnd:40,name:'Difference of two squares',heading:'Two squares with a minus between.',mark:'PATTERN 2',
   write:[[1,8],[10,9]],lines:[['m',T`4x^2-9=(2x)^2-3^2`],['m',T`=(2x-3)(2x+3)`]],spoken:'After taking out the common factor, look again. Four x squared and nine are both squares, and the sign between them is minus. Their square terms give two x and three. Use one minus and one plus so the middle terms cancel.'},
  {id:'P07-03',at:47,voiceEnd:69,name:'When the leading coefficient is one',heading:'Look for a sum and a product.',mark:'PATTERN 3',
   write:[[1,8],[10,8],[19,8]],lines:[['m',T`x^2+x-20`],['m',T`5+(-4)=1,\quad5(-4)=-20`],['m',T`=(x+5)(x-4)`]],spoken:'For x squared plus x minus twenty, ask for a pair that multiplies to negative twenty and adds to positive one. The product is negative, so they need opposite signs. Positive five and negative four do both jobs.'},
  {id:'P07-04',at:80,voiceEnd:108,name:'Split the middle term',heading:'Use the leading coefficient too.',mark:'PATTERN 4',
   write:[[1,8],[10,8],[19,8],[28,8]],lines:[['m',T`6x^2+x-12`],['m',T`=6x^2+9x-8x-12`],['m',T`=3x(2x+3)-4(2x+3)`],['m',T`=(3x-4)(2x+3)`]],spoken:'When the leading coefficient is not one, use the product of first and last coefficients: six times negative twelve is negative seventy-two. Nine and negative eight have that product and add to one. Split the middle term, group the first pair and the second pair, then collect their matching bracket.'},
  {id:'P07-05',at:120,voiceEnd:138,name:'Don’t divide away a solution',heading:'Keep the factor that might be zero.',mark:'WATCH THE TRAP',
   write:[[1,8],[10,8]],lines:[['m',T`x^2-7x=x(x-7)=0`],['m',T`x=0\quad\text{or}\quad x=7`]],spoken:'If you divide this equation by x, you quietly assume x is not zero. But zero works. Factor instead. When a product is zero, at least one factor must be zero. Keep both possibilities.'},
  {id:'P07-06',at:144,voiceEnd:156,name:'Your turn: factor completely',heading:'Start with what every term shares.',mark:'YOUR TURN',
   write:[[2,8]],lines:[['m',T`6x^3-15x^2-9x=0`]],spoken:'Factor the whole expression, then solve. Do not start by dividing by x. There is a common factor, and there is still a quadratic to factor after you take it out.'},
  {id:'P07-07',at:161,voiceEnd:161,name:'Think',heading:'How many different roots?',mark:'PAUSE & SOLVE',
   write:[[0,1]],lines:[['m',T`6x^3-15x^2-9x=0`]],hint:'Take out 3x, then look for two numbers whose product is −6 and whose sum is −5.',challenge:true,spoken:'',
   check:{correct:3,noun:'root',choices:[1,2,3],pass:'Yes. 3x and the two brackets each give a different root.',retry:'Count the root from the common factor as well as the bracket roots.'}},
  {id:'P07-08',at:198,voiceEnd:230,name:'Find one root per factor',heading:'The factor outside counts too.',mark:'SOLUTION',
   write:[[1,8],[10,10],[21,9],[31,8]],lines:[['m',T`3x(2x^2-5x-3)=0`],['m',T`3x(2x^2-6x+x-3)=0`],['m',T`3x(2x+1)(x-3)=0`],['m',T`x=0,\quad x=-\frac12,\quad x=3`]],spoken:'Take out three x. Split negative five x as negative six x plus x. The groups give two x times x minus three, and one times x minus three. The three factors now give zero, negative one half and three. Instead of dividing away x, we gave it its own chance to be zero.'},
  {id:'P07-09',at:245,voiceEnd:268,name:'Choose a pattern and verify',heading:'Expand to check your factors.',mark:'KEEP THIS',
   write:[[2,8]],lines:[['t','Common factor first. Then look for the pattern.']],spoken:'Look for a common factor first. If you have two terms, look for a difference of squares. If you have three terms, choose the method for the leading coefficient you have. If you are unsure, multiply the factors back out.'}
 ]};
})();
