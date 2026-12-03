(()=>{
 const T=String.raw;
 window.QB_EXPLAINERS.lessons.P06={title:'Brackets and binomial products',duration: 183.6,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/p06/', clips:{'P06-01':'P06-01.mp3','P06-02':'P06-02.mp3','P06-03':'P06-03.mp3','P06-04':'P06-04.mp3','P06-05':'P06-05.mp3','P06-07':'P06-07.mp3','P06-08':'P06-08.mp3'}},beats:[
  {id:'P06-01',at:0,voiceEnd:14.1,name:'What a bracket multiplies',heading:'The outside number reaches every term.',mark:'START HERE',
   write:[[3.5,9]],lines:[['m',T`-4(3x-2)=-12x+8`]],spoken:'Suppose somebody only multiplies the first term. Test their answer at x equals zero: the original expression gives positive eight. The negative four multiplies both pieces of the bracket, including the negative two.'},
  {id:'P06-02',at:17.6,voiceEnd:35.1,name:'Collect only like terms',heading:'Same letter. Same power.',mark:'WORKED EXAMPLE',
   write:[[2.5,3.6],[6.1,5.4],[11.5,6]],lines:[['m',T`-2(3x-4)+5x-3`],['m',T`=-6x+8+5x-3`],['m',T`=-x+5`]],spoken:'Distribute negative two first. Negative two times negative four gives positive eight. Collect the x terms and the ordinary numbers in separate groups. Negative six x plus five x is negative x. Eight minus three is five.'},
  {id:'P06-03',at:38.6,voiceEnd:54.9,name:'Account for four products',heading:'Two terms times two terms.',mark:'WORKED EXAMPLE',
   write:[[2.5,4.2],[6.7,7.2],[13.9,7]],lines:[['m',T`(2x+3)(x-4)`],['m',T`=2x^2-8x+3x-12`],['m',T`=2x^2-5x-12`]],spoken:'Multiply two x by each term in the second bracket, then do it again with three. There should be four products before you collect. The two middle ones are negative eight x and positive three x, so together they give negative five x.'},
  {id:'P06-04',at:63,voiceEnd:80.6,name:'Spot the two middle products',heading:'A square repeats the whole bracket.',mark:'THREE PATTERNS',
   write:[[2.5,5],[7.5,5],[12.5,8]],lines:[['m',T`(a+b)^2=a^2+2ab+b^2`],['m',T`(a-b)^2=a^2-2ab+b^2`],['m',T`(a-b)(a+b)=a^2-b^2`]],spoken:'A square means two copies of the whole bracket. In the first line the cross-products are both positive. In the second they are both negative, even though the last term is positive. Only with opposite signs in the two different brackets do the middle products cancel.'},
  {id:'P06-05',at:87,voiceEnd:99.4,name:'Your turn: expand and collect',heading:'Subtract the whole second product.',mark:'YOUR TURN',
   write:[[2.5,9]],lines:[['m',T`3(x-4)-(2x-5)(x+1)`]],spoken:'Expand and simplify this expression. Do the two brackets first. Then subtract the product as a group. As a check, find the value of the original expression when x is zero.'},
  {id:'P06-06',at:102.9,voiceEnd:102.9,name:'Think',heading:'What is the constant term?',mark:'PAUSE & SOLVE',
   write:[[0,1]],lines:[['m',T`3(x-4)-(2x-5)(x+1)`]],hint:'At x = 0, subtract the product −5 × 1 from −12.',challenge:true,spoken:'',
   check:{correct:-7,noun:'constant term',choices:[-17,-7,7],pass:'Yes. At zero, −12 minus −5 is −7.',retry:'Subtract all of the second product, including its negative constant.'}},
  {id:'P06-07',at:137.9,voiceEnd:158,name:'Keep the product in brackets',heading:'Subtract every term inside.',mark:'SOLUTION',
   write:[[2.5,7.2],[9.7,7.2],[16.9,7]],lines:[['m',T`3x-12-(2x^2-3x-5)`],['m',T`=3x-12-2x^2+3x+5`],['m',T`=-2x^2+6x-7`]],spoken:'The product gives two x squared minus three x minus five. Keep it together until you distribute the outside minus. That flips all three signs. Now order the terms by power and collect. The constant term is negative seven, which agrees with substituting zero into the original expression.'},
  {id:'P06-08',at:165.3,voiceEnd:180.1,name:'Check the sign and the power',heading:'Distribute first. Collect second.',mark:'KEEP THIS',
   write:[[3.7,9]],lines:[['m',T`(x+2)^2=x^2+4x+4`]],spoken:'Do every multiplication before collecting. If somebody says x plus two squared is x squared plus four, try x equals one. Nine and five are not the same. Those two middle products have to be there.'}
 ]};
})();
