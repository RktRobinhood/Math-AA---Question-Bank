(()=>{
 const T=String.raw;
 window.QB_EXPLAINERS.lessons.P10={title:'Solving quadratics three ways',duration: 217.7,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/p10/', clips:{'P10-01':'P10-01.mp3','P10-02':'P10-02.mp3','P10-03':'P10-03.mp3','P10-04':'P10-04.mp3','P10-05':'P10-05.mp3','P10-06':'P10-06.mp3','P10-08':'P10-08.mp3','P10-09':'P10-09.mp3'}},beats:[
  {id:'P10-01',at:0,voiceEnd:12.9,name:'Why the right-hand side must be zero',heading:'A product of zero is special.',mark:'START HERE',
   write:[[2.5,10]],lines:[['m',T`(x-2)(x+4)=0`]],spoken:'If the product of two numbers is zero, at least one of them must be zero. If the product is seven instead, that shortcut does not work. First rearrange to put a zero on one side.'},
  {id:'P10-02',at:16.4,voiceEnd:32.2,name:'Use factors when you can see them',heading:'Give each factor a chance to be zero.',mark:'METHOD 1',
   write:[[2.5,5.4],[7.9,4.8],[12.7,9]],lines:[['m',T`x^2-4x-5=0`],['m',T`(x-5)(x+1)=0`],['m',T`x=5\quad\text{or}\quad x=-1`]],spoken:'Negative five and positive one add to negative four and multiply to negative five. Factor with them, then set each bracket equal to zero. A useful last check is to substitute either root into the original equation.'},
  {id:'P10-03',at:41.6,voiceEnd:62.5,name:'Complete the square',heading:'Add the square of half the middle coefficient.',mark:'METHOD 2',
   write:[[2.5,5.7],[8.2,6],[14.2,5.4],[19.6,8]],lines:[['m',T`x^2+6x+7=0`],['m',T`x^2+6x+9=2`],['m',T`(x+3)^2=2`],['m',T`x=-3\pm\sqrt2`]],spoken:'When there is no obvious integer pair, completing the square is a clean route. Move seven to the other side. Half of six is three, and three squared is nine. Add nine to both sides, so the left is x plus three squared. Square rooting gives both signs. Then subtract three.'},
  {id:'P10-04',at:72.7,voiceEnd:89.9,name:'Read the signed coefficients',heading:'Keep the negative sign with b.',mark:'METHOD 3',
   write:[[2.5,6.2],[8.7,5.7],[14.4,10]],lines:[['m',T`2x^2-3x-1=0`],['m',T`a=2,\quad b=-3,\quad c=-1`],['m',T`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`]],spoken:'The formula works for any quadratic, including this one with leading coefficient two. Put it in standard form first. Read the coefficients with their signs: two, negative three and negative one. The denominator is twice the leading coefficient.'},
  {id:'P10-05',at:100.6,voiceEnd:115.6,name:'Substitute before you simplify',heading:'Negative three squared is positive nine.',mark:'WORKED EXAMPLE',
   write:[[2.5,7.7],[10.2,9]],lines:[['m',T`x=\frac{-(-3)\pm\sqrt{(-3)^2-4(2)(-1)}}{2(2)}`],['m',T`=\frac{3\pm\sqrt{17}}4`]],spoken:'Use brackets around negative three under the radical. Its square is positive nine. The product four times two times negative one is negative eight, so subtracting it gives seventeen. Leave both roots in exact form.'},
  {id:'P10-06',at:123.3,voiceEnd:136.9,name:'Your turn: choose a method',heading:'Give both answers exactly.',mark:'YOUR TURN',
   write:[[2.5,9]],lines:[['m',T`x^2+4x=1`]],spoken:'Solve x squared plus four x equals one. Pick a method that uses the structure you can see, and give both roots exactly. If you choose a square, keep the same amount on both sides.'},
  {id:'P10-07',at:140.4,voiceEnd:140.4,name:'Think',heading:'How many different roots?',mark:'PAUSE & SOLVE',
   write:[[0,1]],lines:[['m',T`x^2+4x=1`]],hint:'Half of four is two. Add its square on both sides, then remember both square roots.',challenge:true,spoken:'',
   check:{correct:2,noun:'root',choices:[0,1,2],pass:'Yes. The completed square equals a positive number, so we get both signs.',retry:'After completing the square, remember that two different numbers have the same positive square.'}},
  {id:'P10-08',at:176.4,voiceEnd:195.7,name:'Use both signs of the square root',heading:'Plus and minus give two different roots.',mark:'SOLUTION',
   write:[[2.5,6],[8.5,4.8],[13.3,9]],lines:[['m',T`x^2+4x+4=5`],['m',T`(x+2)^2=5`],['m',T`x=-2\pm\sqrt5`]],spoken:'Complete the square by adding four to both sides. Now x plus two squared equals five. X plus two can be positive root five or negative root five. Subtract two from both possibilities. The roots are negative two plus or minus root five.'},
  {id:'P10-09',at:202.2,voiceEnd:214.2,name:'Pick the shortest clear method',heading:'Choose a method, then verify.',mark:'KEEP THIS',
   write:[[2.5,7]],lines:[['t','Factor if visible. Complete a square. Or use the formula.']],spoken:'Factor when the factors are easy to see. Complete the square when a square is within reach. If neither route looks convenient, use the formula. Keep both roots unless they are the same.'}
 ]};
})();
