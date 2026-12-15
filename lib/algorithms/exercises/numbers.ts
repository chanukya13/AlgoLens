import {exercise,fn,stmt,assign,ret,branch,loop,close,sample,sequence,fault} from "./kit.ts";
function bit(toggle:boolean){
 return exercise({
 id:toggle?"toggle-bit":"test-bit",name:toggle?"Toggle a Bit":"Test a Bit",
 description:toggle?"Flip exactly one bit of a nonnegative integer. At the chosen position, a 0 becomes 1 and a 1 becomes 0. Keep every other bit unchanged.":"Read the bit at position k of a nonnegative integer. Count from the right, starting at position 0 for the least significant bit.",
 constraints:["0 ≤ n ≤ 65,535","0 ≤ k ≤ 15. Bit positions start at 0 on the right."],
 returns:toggle?"The integer after flipping bit k.":"A single 0 or 1.",
 parameterLabel:"Bit position (k)",presets:[sample("Set bit",[13],2),sample("Clear bit",[9],1),sample("Zero",[0],0),sample("High bit",[32768],15)],
 intuition:toggle?"XOR with a single 1 flips only its matching bit.":"A bitwise AND keeps a 1 only where both operands have a 1.",concept:"bit-masks",
 time:"O(1)",space:"O(1)",complexityNote:"A shift creates the mask. One fixed-width bitwise operation applies it, independent of the integer’s value.",
 technique:toggle?"XOR the input with a mask that has one set bit.":"Use AND with a one-bit mask and check for zero.",
 alternatives:["Add the bit index directly to the input.","Reverse every bit in the number."],
 rows:[fn(toggle?"toggleBit":"testBit","int","int n, int k"),assign("mask","mask","1 << k"),assign("apply","value",toggle?"n ^ mask":"n & mask"),
 toggle?ret("value"):ret("value == 0 ? 0 : 1","done","0 if value == 0 else 1"),close()],
 bug:fault(toggle?"Set instead of flip":"Use OR instead of AND","apply",toggle?" ^ ":" & "," | ",toggle?"OR cannot clear a set bit. XOR flips the selected bit in either direction.":"OR with a nonzero mask is always nonzero. AND isolates the selected bit.")
 },([n],k,bug,emit,done)=>{
  const mask=1<<k;emit("mask","Shift 1 left by "+k,"The mask is "+mask+". Only position "+k+" is set.",{n,k,mask},{bits:{value:n,position:k}});
  const value=bug?n|mask:toggle?n^mask:n&mask;
  emit("apply","Apply "+(bug?"OR":toggle?"XOR":"AND"),"Combine "+n+" with "+mask+" to get "+value+".",{n,k,mask,value},{bits:{value,position:k},question:["What integer will the bitwise operation produce before the return line?",value]});
  const answer=toggle?value:Number(value!==0);
  done(answer,toggle?"Only the selected bit changes.":"A nonzero masked value means the selected bit was set.",{n,k,mask,value},{bits:{value:toggle?answer:n,position:k}});
 });
}
const bits=exercise({
 id:"count-bits",name:"Count Set Bits",description:"Count the 1s in the binary representation of a nonnegative integer. For example, 5 is written as 101 in binary and contains two 1s.",
 constraints:["Enter a single integer between 0 and 65,535.","Leading zeroes do not change the answer."],
 returns:"The number of 1 bits.",
 presets:[sample("Mixed bits",[13]),sample("Zero",[0]),sample("Power of two",[16]),sample("All set",[255])],
 intuition:"The count records the number of set bits already shifted out.",concept:"bit-masks",
 time:"O(log(n + 1))",space:"O(1)",complexityNote:"Each shift removes one binary digit. There are at most 16 shifts under this exercise’s input bound.",
 technique:"Read the low bit with AND, then shift right.",alternatives:["Count the decimal digits of the input.","Count every shift as a set bit."],
 rows:[fn("countBits","int","int n"),assign("init","count","0"),loop("loop","n > 0"),stmt("read","count += n & 1"),stmt("shift","n >>= 1"),close("loopEnd"),ret("count"),close()],
 bug:fault("Count every bit position","read","n & 1","1","Shifts also remove zeroes. Add only the lowest bit, which can be either 0 or 1.")
},([n],_,bug,emit,done)=>{
 let count=0;emit("init","Start with zero set bits","The rightmost bit is inspected first.",{n,count},{bits:{value:n}});
 while(n){
  const bit=n&1;count+=bug?1:bit;
  emit("read","Read the low bit "+bit,"AND with 1 isolates the rightmost bit.",{n,bit,count},{bits:{value:n,position:0},question:["What will the set-bit count become?",count]});
  n>>=1;emit("shift","Shift one place right","Drop the inspected bit and expose the next one.",{n,count},{bits:{value:n}});
 }
 done(count,"Nothing remains to shift.",{n,count},{bits:{value:0}});
});

function euclid(multiple:boolean){
 return exercise({
 id:multiple?"lcm":"gcd",name:multiple?"Least Common Multiple":"Greatest Common Divisor",
 description:multiple?"Find the smallest positive integer divisible by both inputs. For example, 12 is the first positive multiple shared by 4 and 6.":"Find the greatest positive integer that divides both inputs without a remainder.",
 constraints:["Enter exactly two integers, separated by a comma.","Both values must be between 1 and 1,000,000."],
 returns:multiple?"The smallest common positive multiple.":"The greatest common positive divisor.",
 presets:[sample("Shared factor",[18,12]),sample("Coprime",[5,7]),sample("Equal inputs",[8,8]),sample("Unit value",[1,9])],
 intuition:"Replacing (x, y) by (y, x mod y) keeps all common divisors.",concept:"divisibility",
 time:"O(log min(a, b))",space:"O(1)",complexityNote:"Remainders shrink quickly, requiring logarithmically many divisions in the smaller input. Only a fixed number of integers are stored.",
 technique:multiple?"Use (a / gcd(a, b)) × b.":"Repeat Euclid’s remainder step until the second value is zero.",
 alternatives:["Always return the larger input.","Subtract the inputs exactly once."],
 rows:[fn(multiple?"leastMultiple":"greatestDivisor",multiple?"long":"int"),
 stmt("init","int x = a[0], y = a[1]","x, y = a","int x = a[0], y = a[1]","let [x, y] = a"),
 loop("loop","y != 0"),assign("remainder","r","x % y"),stmt("move","x = y; y = r","x, y = y, r"),close("loopEnd"),
 multiple?ret("(long) (a[0] / x) * a[1]","done","(a[0] // x) * a[1]","(long long) (a[0] / x) * a[1]","(a[0] / x) * a[1]"):ret("x"),close()],
 bug:multiple?{label:"Forget to divide by the GCD",line:"done",change:s=>s.replace(/a\[0\] \/\/? x/,"a[0]"),explanation:"Shared factors are counted twice in a plain product. Divide by the GCD first."}:fault("Return the last remainder","done","return x","return y","The final remainder y is zero. The last nonzero divisor is x.")
 },(a,_,bug,emit,done)=>{
  let [x,y]=a;const rem:number[]=[];const view=()=>sequence("Remainders",rem);
  emit("init","Start with "+x+" and "+y,"Use the pair as dividend and divisor.",{x,y},{structure:view()});
  while(y!==0){
   const r=x%y;rem.push(r);emit("remainder",x+" mod "+y+" = "+r,"Any number dividing both inputs also divides this remainder.",{x,y,r},{structure:view(),question:["What is the next remainder?",r]});
   [x,y]=[y,r];emit("move","Use the smaller pair",y?"The remainder becomes the next divisor.":"Zero remainder ends the search.",{x,y},{structure:view()});
  }
  const answer=multiple?(a[0]/(bug?1:x))*a[1]:bug?y:x;
  done(answer,multiple?"Divide "+a[0]+" by "+x+" before multiplying by "+a[1]+".":"The last nonzero divisor is "+x+".",{x,y},{structure:view()});
 });
}
const prime=exercise({
 id:"is-prime",name:"Check for a Prime Number",description:"Decide whether n is prime. A prime number is an integer greater than 1 with exactly two positive divisors, 1 and itself.",
 constraints:["Enter a single integer from 0 to 1,000,000.","Both 0 and 1 are nonprime."],returns:"true if n is prime, otherwise false.",
 presets:[sample("Prime",[29]),sample("Perfect square",[49]),sample("Smallest prime",[2]),sample("One",[1])],
 intuition:"If n has a factor larger than its square root, the paired factor must be smaller.",concept:"divisibility",
 time:"O(√n)",space:"O(1)",complexityNote:"At most floor(√n) − 1 candidate divisors need to be checked for n ≥ 2. A single trial divisor is stored.",
 technique:"Test divisors from 2 through the square root, inclusive.",alternatives:["Check divisibility by 1 only.","Exclude the square root for perfect squares."],
 rows:[fn("isPrime","boolean","int n"),branch("small","n < 2"),ret("false","reject","False"),close("ifEnd"),
 assign("init","d","2"),loop("loop","d * d <= n"),branch("test","n % d == 0"),ret("false","composite","False"),close("testEnd"),stmt("next","d += 1"),close("loopEnd"),ret("true","done","True"),close()],
 bug:fault("Skip the square root","loop"," <= "," < ","A perfect square can have its only nontrivial factor exactly at the square root. Include that endpoint.")
},([n],_,bug,emit,done)=>{
 emit("small","Check the lower bound","A prime must be greater than 1.",{n});
 if(n<2)return done("false","Numbers below 2 cannot have exactly two positive divisors.",{n},{},"reject");
 let d=2;emit("init","Begin with divisor 2","Every positive integer is divisible by 1. Start at the next integer.",{n,d});
 while(bug?d*d<n:d*d<=n){
  const remainder=n%d;emit("test","Try divisor "+d,n+" mod "+d+" = "+remainder+". "+(remainder?"Try the next divisor.":"A factor has been found."),{n,d,remainder},{question:["What remainder will division by "+d+" give?",remainder]});
  if(!remainder)return done("false",d+" is a nontrivial divisor of "+n+".",{n,d},{},"composite");
  d++;emit("next","Advance to "+d,"Smaller candidates have all been ruled out.",{n,d});
 }
 done("true","No factor was found through the square root.",{n,d});
});
export const numbers=[bit(false),bit(true),bits,euclid(false),euclid(true),prime];
