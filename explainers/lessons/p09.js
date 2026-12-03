(()=>{
 const T=String.raw;
 window.QB_EXPLAINERS.lessons.P09={title:'Linear equations, inequalities and rearranging formulas',duration:302,board:'pen',
 audio:{status:'pending',clipDirectory:'audio/p09/',clips:{}},beats:[
  {id:'P09-01',at:0,voiceEnd:13,name:'Do it to both sides',heading:'Every term counts.',mark:'START HERE',
   write:[[1,11]],lines:[['m',T`\frac{x}{2}+3=5\quad\Longrightarrow\quad x+6=10`]],spoken:'If you double the left side to clear the fraction, the three doubles too. Doubling a whole side means doubling every term. The right side must be doubled as well.'},
  {id:'P09-02',at:19,voiceEnd:47,name:'Clear denominators first',heading:'Multiply the whole equation by six.',mark:'WORKED EXAMPLE',
   write:[[1,10],[12,11],[24,9],[34,6]],lines:[['m',T`\frac{x-2}{3}-\frac{x+1}{2}=1`],['m',T`2(x-2)-3(x+1)=6`],['m',T`2x-4-3x-3=6`],['m',T`-x=13\quad\Longrightarrow\quad x=-13`]],spoken:'Six is the smallest positive whole number that both denominators divide. Multiply everything by six, including the one on the right. Keep the second numerator inside brackets until you distribute negative three. Combine the like terms, then isolate x.'},
  {id:'P09-03',at:63,voiceEnd:83,name:'Why the inequality reverses',heading:'A negative reverses the order.',mark:'INEQUALITY',
   visual:'prior-p2-numberline-included',diagramEnd:23,write:[[1,8],[10,8],[19,6]],lines:[['m',T`7-3x\le1`],['m',T`-3x\le-6`],['m',T`x\ge2`]],spoken:'Take away seven from both sides. Now divide by negative three, so the order reverses. To see why, two is less than five, but negative two is greater than negative five. The answer includes two and all the values to its right.'},
  {id:'P09-04',at:94,voiceEnd:119,name:'Change the subject of a formula',heading:'Treat the other letters as known.',mark:'REARRANGE',
   write:[[1,8],[10,11],[22,9]],lines:[['m',T`A=\frac{(b+c)h}{2}`],['m',T`\frac{2A}{h}=b+c\quad(h\ne0)`],['m',T`c=\frac{2A}{h}-b`]],spoken:'Make c the subject of this area formula. Multiply both sides by two. Divide all of the left side by h to free the bracket, which needs a nonzero h. Subtract b last, and c is on its own.'},
  {id:'P09-05',at:135,voiceEnd:162,name:'Collect the target letter when it appears twice',heading:'Make one factor out of the x terms.',mark:'REARRANGE',
   write:[[1,8],[10,9],[20,10],[31,8]],lines:[['m',T`y=\frac{3x+2}{x-4},\quad x\ne4`],['m',T`yx-4y=3x+2`],['m',T`x(y-3)=4y+2`],['m',T`x=\frac{4y+2}{y-3},\quad y\ne3`]],spoken:'This time, x appears in two places. Multiply by the denominator, then collect both x terms on one side. Factor out x and divide the whole other side by y minus three. If y were three, the previous line would say zero equals fourteen, so that value is not possible.'},
  {id:'P09-06',at:180,voiceEnd:193,name:'Your turn: solve and sketch the interval',heading:'Check the sign just before you divide.',mark:'YOUR TURN',
   write:[[2,8]],lines:[['m',T`5-\frac{2x+1}{3}>2`]],spoken:'Solve this inequality and sketch the answer on a number line. Decide which side of the endpoint to shade, and whether the endpoint itself belongs to your answer.'},
  {id:'P09-07',at:198,voiceEnd:198,name:'Think',heading:'What is the boundary value?',mark:'PAUSE & SOLVE',
   write:[[0,1]],lines:[['m',T`5-\frac{2x+1}{3}>2`]],hint:'Multiply the whole inequality by 3. Keep the numerator inside brackets while subtracting it.',challenge:true,spoken:'',
   check:{correct:4,noun:'boundary value',choices:[-4,4,8],pass:'Yes. Now decide which side works and whether to include 4.',retry:'Once you get −2x > −8, divide by −2 and reverse the inequality.'}},
  {id:'P09-08',at:235,voiceEnd:265,name:'Use an open dot at four',heading:'Less than means the left side.',mark:'SOLUTION',
   visual:'prior-p2-numberline-open',diagramEnd:26,write:[[1,9],[11,9],[21,6]],lines:[['m',T`15-(2x+1)>6`],['m',T`-2x>-8`],['m',T`x<4`]],spoken:'Multiply by three, distribute the subtraction and collect. Dividing by negative two turns greater than into less than. An open dot at four shows that four is not included. Test zero in the original: five minus one third really is greater than two.'},
  {id:'P09-09',at:278,voiceEnd:292,name:'Keep the operations honest',heading:'Undo operations on the whole side.',mark:'KEEP THIS',
   write:[[2,7]],lines:[['t','Negative multiplier or divisor? Reverse the order.']],spoken:'When you clear a fraction or change the subject, act on the whole side. For an inequality, reverse its direction only if you multiply or divide by a negative number.'}
 ]};
})();
