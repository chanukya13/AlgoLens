import {calculate,check} from "../working.ts";
import { tracePrime } from "../prime.ts";
import {method,fn,stmt,branch,assign,times,ret,close,loop,boolReturn} from "./kit.ts";
export function arithmeticBit(toggle:boolean){
 return method("Brute force","Build the place value","Double 1 exactly k times to obtain the place value, then divide and take the remainder modulo 2."+(toggle?" Add or subtract the place value to flip the bit.":""),
 "O(k + 1)","There are k doublings and a fixed number of arithmetic operations. The lesson limits k to 15.",
 "O(1)","A counter, place value and single bit fit a fixed number of registers.",
 [fn(toggle?"flip":"read","int","int n, int k"),assign("init","place","1"),times("loop","i","0","k"),stmt("double","place *= 2"),close("loopEnd"),stmt("bit","int bit = (n / place) % 2","bit = (n // place) % 2","int bit = (n / place) % 2","const bit = Math.floor(n / place) % 2"),
 toggle?ret("bit == 0 ? n + place : n - place","done","n + place if bit == 0 else n - place"):ret("bit"),close()],
 ([n],k,step,done)=>{
  let place=1;
  step("init","Start at the rightmost bit","Position 0 has place value 1.",{n,k,place},{bits:{value:n,position:0}});
  for(let i=0;i<k;i++){
   place*=2;step("double","Double to "+place,"Every position to the left has twice the weight.",{i,place,k},{bits:{value:n,position:i+1},question:["What is the next place value?",place]});
  }
  const bit=Math.floor(n/place)%2;
  step("bit","Read "+bit+" at position "+k,"Division drops the lower bits. The remainder modulo two isolates this one.",{n,k,bit,place},{bits:{value:n,position:k},question:["What is the bit at position "+k+"?",bit]});
  const value=toggle?n+(bit?-place:place):bit;
  done(value,toggle?"Change only this position by its exact weight.":"The remainder is the selected bit.",{bit,place},{bits:{value:toggle?value:n,position:k}});
 });
}
export const clearBits=method("Optimal","Clear the lowest 1","Use n AND (n − 1) to remove one set bit at a time. This is Brian Kernighan’s method.",
 "O(s + 1)","Each iteration clears one of s set bits. With all bits set the worst case is still linear in bit width. Sparse inputs need fewer iterations.",
 "O(1)","Keep only the counter and current integer. The examples use fixed-width numbers.",
 [fn("clearBits","int","int n"),assign("init","count","0"),loop("loop","n > 0"),stmt("clear","n = n & (n - 1)"),stmt("inc","count += 1"),close("loopEnd"),ret("count"),close()],
 ([n],_,step,done)=>{
  let count=0;step("init","Start counting","Every set bit contributes exactly once.",{n,count},{bits:{value:n}});
  while(n>0){
   const pos=Math.log2(n&-n);n&=n-1;
   step("clear","Clear the 1 at position "+pos,"Subtracting 1 flips the lowest 1 and the zeroes below it. AND keeps only the higher set bits.",{n,count},{bits:{value:n,position:pos},question:["What integer remains after clearing the lowest 1?",n]});
   step("inc","Count one removal","Each pass removes exactly one set bit.",{n,count:++count},{bits:{value:n}});
  }
  done(count,"No set bits remain.",{n,count},{bits:{value:n}});
 });

// Compress failed probes into ranges for large values. Every candidate is still tested.
function report(count:number){return count<=12 || count%4096===0;}
export function testFactors(lcm:boolean){
 const name=lcm?"multiple":"divisor";
 return method("Brute force",lcm?"Try multiples":"Try divisors",lcm?"Start with the larger input and test its multiples in order. Stop at the first one divisible by the other input.":"Try divisors in descending order from the smaller input. The first one that divides both is the greatest.",
 "O(min(a, b))",lcm?"At most min(a, b) multiples are tried. The product a × b must work.":"At most min(a, b) candidates are checked, ending at 1.",
 "O(1)","The candidate and the two inputs use a fixed number of integer slots.",
 [fn(lcm?"commonMultiple":"commonDivisor",lcm?"long":"int"),
 stmt("small","int small = Math.min(a[0], a[1])","small = min(a)","int small = min(a[0], a[1])","const small = Math.min(...a)"),
 stmt("large","int large = Math.max(a[0], a[1])","large = max(a)","int large = max(a[0], a[1])","const large = Math.max(...a)"),
 assign("init","d",lcm?"large":"small",lcm?"long":"int"),
 loop("test",lcm?"d % small != 0":"small % d != 0 || large % d != 0",lcm?"d % small != 0":"small % d != 0 or large % d != 0"),
 stmt("next",lcm?"d += large":"d -= 1"),close("loopEnd"),ret("d"),close()],
 (a,_,step,done)=>{
  const small=Math.min(...a),large=Math.max(...a),delta=lcm?large:-1;
  let d=lcm?large:small,count=0,group=0;
  step("init","Try "+d,"This is the first possible "+name+".",{d,small,large},{work:calculate("d = "+d,undefined,"Check the remainder")});
  function test(candidate:number,failed:boolean,skipped:number){
   const expression=lcm?candidate+" % "+small+" ≠ 0":
     small+" % "+candidate+" ≠ 0 or "+large+" % "+candidate+" ≠ 0";
   const remainder=lcm?String(candidate%small):small%candidate+" or "+large%candidate;
   step("test","Check "+candidate,(skipped?"After "+skipped+" more failed candidates, ":"")+
     (failed?"A nonzero remainder rules this candidate out.":"The divisibility test succeeds."),
     {d:candidate,small,large,failed:count},{work:check("while",expression,failed,lcm?"Add "+large:"Subtract 1","Return d",lcm?remainder+" ≠ 0":small%candidate+" ≠ 0 or "+large%candidate+" ≠ 0")});
  }
  while(lcm?d%small!==0:small%d!==0||large%d!==0){
   if(report(count+1))test(d,true,group);
   d+=delta;count++;group++;
   if(report(count)){
    step("next","Advance to "+d,group>1?"Grouped "+group+" failed tests. Each candidate failed the divisibility check.":lcm?"The candidate was not divisible by both. Add the larger number.":"The candidate failed. Try the next smaller divisor.",{d,small,large,failed:count},{work:calculate((d-delta)+(lcm?" + "+large:" − 1"),"d = "+d,"Check again",true),question:group===1?["Which candidate will be tested next?",d]:undefined});
    group=0;
   }
  }
  test(d,false,group);
  done(d,"Candidates were tried in order, so this is the first valid "+name+".",{d,tests:count+1},{work:calculate("return "+d,lcm?"LCM":"GCD")});
 });
}
export const trialPrime=method("Brute force","Try every divisor","Check divisors from 2 to n − 1. A single exact division proves the number is composite.",
 "O(n)","A prime requires n − 2 divisibility tests. Large runs of failed tests are grouped for playback.","O(1)","Only the current divisor and the input are needed.",
 [fn("trialPrime","boolean","int n"),branch("guard","n < 2"),boolReturn(false,"small"),close("guardEnd"),times("loop","d","2","n"),branch("test","n % d == 0"),boolReturn(false,"factor"),close("ifEnd"),close("loopEnd"),boolReturn(true),close()],
 ([n],_,step,done)=>tracePrime(n,"linear",step,done));
