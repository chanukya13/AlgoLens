import {calculate,check,integerDivision} from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,divide,fixed} from "./kit.ts";

const fib=lesson({
 id:"fibonacci",name:"Fibonacci Number",concept:"recursion-stack",
 description:"Starting with F(0) = 0 and F(1) = 1, every later term adds the previous two terms. Follow the two recursive branches to find F(n).",
 constraints:["One integer from 0 to 12.","The small bound lets you inspect every repeated call."],returns:"The term at zero-based position n.",
 presets:[sample("Two branches",[5]),sample("Base case",[1]),sample("Zero",[0])],
 alternatives:["Return one for both base cases.","Multiply the results of the two branches."],bug:fault("Merge both base cases","base","return n","return 1","F(0) must be zero, while F(1) is one.")
},solution("Branching recursion","Return n for 0 or 1. For larger n add the results of the two smaller calls.",
 "O(2ⁿ)","Each call branches at most twice for at most n levels. This exponential upper bound comes from recomputing the same terms.","O(n)","Only one nested path of at most n calls is active at a time.",
 [fn("fib","int","int n"),branch("test","n < 2"),ret("n","base"),close("endTest"),assign("first","x","fib(n - 1)"),assign("second","y","fib(n - 2)"),ret("x + y"),close()],
 ([n],_,bug,step,done)=>{
  const stack:number[]=[],view=()=>({structure:sequence("Pending calls",stack.map(i=>"F("+i+")"),"stack")});
  function solve(i:number):number{
   stack.push(i);step("test","Enter F("+i+")",i<2?"This term has a direct answer.":"The answer depends on the two preceding terms.",{n:i,depth:stack.length},
     {...view(),work:check("if",i+" < 2",i<2,"Base case",i>=2?"Call F("+(i-1)+")":"Recurse")});
   let value=bug?1:i;const vars:Record<string,number>={n:i};
   if(i>=2){
    const x=solve(i-1);step("first","Remember F("+(i-1)+") = "+x,"Keep this result while finding the other term.",{n:i,x},{...view(),work:calculate("F("+(i-1)+")","x = "+x,"Call F("+(i-2)+")")});
    const y=solve(i-2);Object.assign(vars,{x,y});value=x+y;
    step("second","The second branch returns "+y,"Now both terms are available.",vars,{...view(),work:calculate("F("+(i-2)+")","y = "+y,"Add x and y")});
   }
   const why=i<2?"The base case stops this branch.":"The two earlier terms add up to "+value+".";
   const next=i===n?undefined:"Resume F("+stack.at(-2)+")";
   const work=i<2?calculate("F("+i+")","return "+value,next):calculate(vars.x+" + "+vars.y,"return "+value,next);
   const frame={...view(),work,question:["What value does F("+i+") return?",value] as [string,number]};
   if(i===n)done(value,why,vars,frame,i<2?"base":"done");
   else step(i<2?"base":"done","Return "+value,why,{...vars,value},frame);
   stack.pop();return value;
  }solve(n);
 },"Brute force"),
 method("Optimal","Keep two terms","Compute each term only once, using two moving values.","O(n)","A loop performs exactly n additions.","O(1)","Only two terms and a temporary value are kept.",
 [fn("nextFib","int","int n"),assign("zero","x","0"),assign("one","y","1"),times("loop","i","0","n"),assign("next","z","x + y"),stmt("first","x = y"),stmt("second","y = z"),close("endLoop"),ret("x"),close()],
 ([n],_,step,done)=>{let x=0,y=1;step("one","Start with 0 and 1","The pair holds two adjacent terms.",{n,x,y},{work:calculate("x = 0, y = 1",undefined,"Check i")});
  for(let i=0;;i++){
   step("loop","Are there terms left?","Shift the pair once per term.",{i,n,x,y},{work:check("for",i+" < "+n,i<n,"Add x and y","Return x")});
   if(i===n)break;
   const z=x+y;step("next","Add the two terms","Their sum is the next Fibonacci number.",{i,x,y,z},{work:calculate(x+" + "+y,"z = "+z,"Shift x"),question:["What is the next term?",z]});
   x=y;step("first","Move y to x","The second term becomes the first.",{i,x,y,z},{work:calculate("x = y","x = "+x,"Shift y")});
   y=z;step("second","Move z to y","The sum becomes the second term.",{i,x,y},{work:calculate("y = z","y = "+y,"Next term",true)});
  }
  done(x,"The first value now holds F("+n+").",{n,x,y},{work:calculate("return "+x,"F("+n+")")});
 }),true);

const power=lesson({
 id:"power-two-n",name:"Compute 2 to the Power n",concept:"recursion-stack",description:"Calculate 2ⁿ by splitting the exponent in half. Watch how a single smaller result can be reused twice.",
 constraints:["Enter one integer from 0 to 30.","All answers fit a signed 32-bit integer."],returns:"The integer 2ⁿ, including 1 for n = 0.",
 presets:[sample("Odd exponent",[7]),sample("Even exponent",[6]),sample("Zero",[0])],
 alternatives:["Square a smaller result and ignore odd exponents.","Use zero as the result for exponent zero."],
 bug:fault("Double even powers","odd","== 1","== 0","Only odd exponents have a leftover factor of two after halving.")
},solution("Exponentiation by squaring","Square the power for half the exponent. Multiply by two once more only when the exponent is odd.",
 "O(log n)","Each nonzero call halves its argument and makes only one recursive call.","O(log n)","One waiting stack frame is stored per halving.",
 [fn("power","int","int n"),branch("zero","n == 0"),ret("1","base"),close("endBase"),stmt("smaller","int half = power(n / 2)","half = power(n // 2)","int half = power(n / 2)","const half = power(Math.floor(n / 2))"),assign("square","value","half * half"),branch("odd","n % 2 == 1"),stmt("double","value *= 2"),close("endOdd"),ret("value"),close()],
 ([n],_,bug,step,done)=>{
  const stack:number[]=[];const view=()=>({structure:sequence("Waiting exponents",stack,"stack")});
  function solve(i:number):number{
   stack.push(i);step("zero","Check exponent "+i,"Zero means an empty product, worth one.",{n:i},{...view(),work:check("if",i+" == 0",i===0,"Return 1","Halve exponent")});let value=1;
   if(i){
    const j=Math.floor(i/2);step("smaller","Solve a smaller power","Halving the exponent reduces the number of multiplications.",{n:i},{...view(),work:integerDivision(calculate(i+" ÷ 2","power("+j+")","Check exponent",true),i,2),question:["What exponent enters the next call?",j]});
    const half=solve(j);value=half*half;step("square","Square "+half,"This accounts for "+(2*j)+" factors of two.",{n:i,half,value},{...view(),work:calculate(half+" × "+half,"value = "+value,"Check the remainder")});
    const double=i%2===(bug?0:1);
    step("odd","Check whether to double",bug?"The changed test doubles even powers.":"An odd exponent leaves one extra factor of two.",
      {n:i,value},{...view(),work:check("if",i+" % 2 == "+(bug?0:1),double,"Double value","Return value")});
    if(double){const before=value;value*=2;step("double","Multiply by the extra two",bug?"The modified condition selected this step.":"An odd exponent has one more factor.",{n:i,value},{...view(),work:calculate(before+" × 2","value = "+value,"Return value")});}
   }
   const frame={...view(),work:calculate("return "+value,undefined,i===n?undefined:"Resume power("+stack.at(-2)+")")};
   if(i===n)done(value,"All factors have been accounted for.",{n,value},frame,i?"done":"base");
   else step(i?"done":"base","Return "+value,"The waiting call can reuse this power.",{n:i,value},frame);
   stack.pop();return value;
  }solve(n);
 },"Optimal time"),
 method("Baseline","Repeated doubling","Multiply by two once for each unit of the exponent.","O(n)","The loop performs n multiplications.","O(1)",fixed,
 [fn("doubleN","int","int n"),assign("init","value","1"),times("loop","i","0","n"),stmt("double","value *= 2"),close("endLoop"),ret("value"),close()],
 ([n],_,step,done)=>{let value=1;step("init","Start with 1","There are no factors yet.",{value,n},{work:calculate("value = 1",undefined,"Check i")});
  for(let i=0;;i++){
   step("loop","Are there factors left?","Include exactly "+n+" factors of two.",{i,n,value},{work:check("for",i+" < "+n,i<n,"Double value","Return value")});
   if(i===n)break;
   const before=value; value*=2;
   step("double","Double the product","We have used "+(i+1)+" factors.",{i,n,value},{work:calculate(before+" × 2","value = "+value,"Next factor",true),question:["What is the doubled value?",value]});
  }
  done(value,"The loop used exactly n factors.",{n,value},{work:calculate("return "+value)});}));

const bitConstraints=["One nonnegative integer from 0 to 65,535.","The display uses 16 bit positions."];
const complement=lesson({
 id:"bit-complement",name:"Number Complement",concept:"bit-masks",description:"Flip every digit in the shortest binary representation. For example, 101 becomes 010. Treat zero as one binary digit.",
 constraints:bitConstraints,returns:"The decimal value of the flipped bits. Zero becomes 1.",
 presets:[sample("Alternating",[10]),sample("All ones",[7]),sample("Zero",[0])],
 alternatives:["Flip all 16 slots even if unused.","Combine the mask and number with OR."],
 bug:fault("Use OR in place of XOR","flip"," ^ "," | ","OR sets bits but never clears them. XOR toggles every masked position.")
},solution("Build a mask of ones","Grow a mask until it covers the significant bits, then XOR the number with it.",
 "O(log n)","One shift adds one mask bit. A positive number uses floor(log₂ n) + 1 positions. Zero takes one check.","O(1)","The input, mask and output each occupy one fixed-width integer.",
 [fn("complement","int","int n"),assign("init","mask","1"),loop("loop","mask < n"),stmt("grow","mask = (mask << 1) | 1"),close("endLoop"),assign("flip","value","n ^ mask"),ret("value"),close()],
 ([n],_,bug,step,done)=>{
  let mask=1;step("init","Start with a one-bit mask","Even zero needs one position.",{n,mask},{bits:{value:mask}});
  while(mask<n){mask=mask*2+1;step("grow","Append a 1 to the mask","A left shift makes room for the new low bit.",{n,mask},{bits:{value:mask},question:["What is the new mask value?",mask]});}
  const value=bug?n|mask:n^mask;step("flip","Apply mask "+mask,"XOR changes just the selected positions.",{n,mask,value},{bits:{value},question:["What decimal number results?",value]});
  done(value,"Leading unused positions stay zero.",{n,mask,value},{bits:{value}});
 }),
 method("Alternative","Read remainders","Use division to read each bit and add the place value for every zero.","O(log n)","Integer division by two removes one digit per pass.","O(1)",fixed,
 [fn("flipDigits","int","int n"),branch("zero","n == 0"),ret("1","base"),close("endZero"),assign("init","value","0"),assign("one","place","1"),loop("loop","n > 0"),branch("even","n % 2 == 0"),stmt("add","value += place"),close("endEven"),divide("drop","n",2),stmt("double","place *= 2"),close("endLoop"),ret("value"),close()],
 ([n],_,step,done)=>{if(!n)return done(1,"Zero has one bit to flip.",{n},{bits:{value:1}},"base");let value=0,place=1;
  step("one","Start at the units position","A zero bit will contribute its place value.",{n,place,value},{bits:{value:n}});
  while(n){if(n%2===0)value+=place;step(n%2?"even":"add","Read the lowest bit","Only a zero in the input becomes a one.",{n,value,place},{bits:{value:n,position:0}});n=Math.floor(n/2);place*=2;}
  done(value,"Every input bit was inverted.",{value},{bits:{value}});
 }));

const oneBit=lesson({
 id:"power-of-two",name:"Is It a Power of Two?",concept:"bit-masks",description:"Decide whether an integer equals 2 raised to a nonnegative whole power. One qualifies because 2⁰ is 1.",
 constraints:bitConstraints,returns:"true for 1, 2, 4, 8 and other powers of two. Zero is false.",
 presets:[sample("One bit",[16]),sample("Several bits",[12]),sample("Zero",[0])],
 alternatives:["Accept zero as a power of two.","Check only whether the last bit is zero."],
 bug:fault("Allow zero","done","n > 0","n >= 0","Clearing a bit of zero also produces zero. A positive input is required.")
},solution("Clear the lowest one","A positive number is a power of two exactly when clearing its lowest set bit leaves zero.",
 "O(1)","A subtraction, a bitwise AND and two comparisons operate on fixed-width words.","O(1)","Only one intermediate integer is kept.",
 [fn("powerOfTwo","boolean","int n"),assign("clear","rest","n & (n - 1)"),ret("n > 0 && rest == 0","done","n > 0 and rest == 0"),close()],
 ([n],_,bug,step,done)=>{
  step("signature","Inspect the binary digits","A power of two has exactly one set bit.",{n},{bits:{value:n}});
  const rest=n&(n-1);step("clear","Clear the rightmost 1","Subtracting one flips the trailing zeros and the lowest set bit. AND removes that bit.",{n,rest},{bits:{value:rest},question:["What is left after clearing the lowest set bit?",rest]});
  done(String((bug?n>=0:n>0)&&rest===0),"Check that the original was positive and nothing remains.",{n,rest},{bits:{value:n}});
 }),
 method("Alternative","Repeated halving","Divide even values by two until an odd number remains.","O(log n)","A power of two takes log₂ n divisions before reaching one.","O(1)",fixed,
 [fn("halve","boolean","int n"),loop("loop","n > 1 && n % 2 == 0","n > 1 and n % 2 == 0"),divide("halve","n",2),close("endLoop"),ret("n == 1"),close()],
 ([n],_,step,done)=>{step("loop","Look for a factor of two","An even number above one can be halved.",{n},{bits:{value:n}});while(n>1&&n%2===0){n/=2;step("halve","Remove a factor of two","Halving removes a trailing zero bit.",{n},{bits:{value:n}});}done(String(n===1),"Only powers of two end at one.",{n},{bits:{value:n}});}));
export const numbersCourse=[fib,power,complement,oneBit];
