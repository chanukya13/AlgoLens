import { calculate, check, integerDivision, rowOf, withRows, type Working } from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,mutable,swap,buffer,divide,either,fixed,vector,type Frame} from "./kit.ts";
import {merge,makeMerge,simpleSort} from "../approaches/sorting.ts";

function digits(palindrome:boolean){
 const op=palindrome?"value = value * 10 + digit":"value += digit";
 return lesson({
  id:palindrome?"number-palindrome":"digit-sum", name:palindrome?"Palindrome Number":"Sum the Digits",
  description:palindrome?"Read a whole number backward, one digit at a time. Decide whether the result equals the original number.":"Add the decimal digits of one whole number. For 307, combining 3, 0 and 7 gives 10. Stop after one pass over the digits.",
  constraints:["One integer from 0 to 1,000,000.","Leading zeros do not count as digits."],returns:palindrome?"true if the number reads the same in both directions.":"The sum of the digits. Zero gives 0.",
  presets:[sample(palindrome?"Mirrored":"Three digits",[palindrome?1221:307]),sample("Ends in zero",[120]),sample("Single digit",[7]),sample("Zero",[0])],
  concept:"divisibility",bug:fault("Stop one digit early","check","n > 0","n > 9","A single remaining digit is still part of the number."),
  alternatives:["Use the quotient as the last digit.","Stop before processing the leftmost digit."]
 },solution(palindrome?"Reverse the digits":"Peel off digits",palindrome?"Append each extracted digit to the reverse, then compare with the original.":"Take the remainder after division by 10, add it to the total, then remove that digit.",
 "O(d)","Dividing by 10 removes one of the d decimal digits each time.","O(1)",fixed,
 [fn(palindrome?"palindrome":"digitSum",palindrome?"boolean":"int","int n"),...(palindrome?[assign("save","original","n")]:[]),assign("init","value","0"),loop("check","n > 0"),assign("read","digit","n % 10"),stmt("add",op),divide("remove","n",10),close("loopEnd"),ret(palindrome?"value == original":"value"),close()],
 ([original],_,bug,step,done)=>{
  let n=original,value=0;
  // Keep the digit we are consuming and the number being built in view.
  const digits=(x:number)=>String(x).split("").map(Number);
  const show=(work:Working,read=false,write=false)=>{
   const input=digits(n),out=digits(value);
   return withRows(work,rowOf("n",input,{read:read?[input.length-1]:[]}),
     rowOf("value",out,{write:write?out.length-1:undefined}));
  };
  if (palindrome) step("save","Keep the original number","We will need it to check the reversed number.",{original,n},
    {work:calculate(`original = ${n}`,undefined,"Start the reverse")});
  step("init","Start with zero","No digits have been processed yet.",{n,value},{work:show(calculate("value = 0",undefined,"Check the while condition"),false,true)});
  const stop=bug?9:0;
  for(;;){
   const more=n>stop;
   step("check","Are there more digits?",more?"Read the rightmost digit next.":"The condition is false. Leave the loop.",{n,value},
    {work:show(check("while",`${n} > ${stop}`,more,"Read a digit",palindrome?"Compare numbers":"Return the sum"))});
   if(!more)break;
   const digit=n%10;
   step("read","Read the last digit",n+" divided by 10 leaves remainder "+digit+".",{n,digit,value},{work:show(calculate(`${n} % 10`,`digit = ${digit}`,palindrome?"Append this digit":"Add this digit"),true),question:["Which digit is on the right?",digit]});
   const previous=value, before=n;
   value=palindrome?value*10+digit:value+digit;
   step("add",palindrome?"Append "+digit:"Add "+digit,palindrome?"Multiplying by ten makes room for one more digit.":"Each digit contributes once, even if its value is zero.",{n,digit,value},{work:show(calculate(palindrome?`${previous} × 10 + ${digit}`:`${previous} + ${digit}`,`value = ${value}`,"Drop the last digit"),true,true),question:["What is the new value?",value]});
   n=Math.floor(n/10);
   step("remove","Drop the processed digit","Integer division by ten keeps the part to its left.",{n,value},{work:show(integerDivision(calculate(`${before} ÷ 10`,`n = ${n}`,"Back to while",true),before,10))});
  }
  done(palindrome?String(value===original):value,palindrome?"Compare "+value+" with "+original+".":"Every decimal digit has contributed once.",{original,value},
    {work:withRows(palindrome?calculate(`${value} == ${original}`,`return ${value===original}`):calculate(`return ${value}`,"Sum of digits"),
      rowOf("input",digits(original)),rowOf("value",digits(value)))});
 }),
 method("Alternative","Read as text",palindrome?"Compare the characters at opposite ends.":"Read each character and convert it to its digit value.",
 "O(d)","Making the string and scanning its d characters both take linear time.","O(d)","The text representation stores all d digits.",
 [fn("withText",palindrome?"boolean":"int","int n"),stmt("text","String s = Integer.toString(n)","s = str(n)","string s = to_string(n)","const s = String(n)"),stmt("size","int size = s.length()","size = len(s)","int size = (int)s.size()","const size = s.length"),
 ...(palindrome?[times("loop","i","0","size"),branch("stop","i >= size - i - 1"),stmt("stopHere","break"),close("endStop"),branch("test","s.charAt(i) != s.charAt(size - i - 1)","s[i] != s[size - i - 1]","s[i] != s[size - i - 1]","s[i] != s[size - i - 1]"),ret("false","miss","False"),close("endTest"),close("endLoop"),ret("true","done","True")]:
 [assign("init","total","0"),times("loop","i","0","size"),stmt("add","total += s.charAt(i) - '0'","total += int(s[i])","total += s[i] - '0'","total += Number(s[i])"),close("endLoop"),ret("total")]),close()],
 ([n],_,step,done)=>{
  const s=String(n),frame={structure:sequence("Digits from the left",s.split(""))};let total=0;
  const digits=s.split("").map(Number);
  const show=(work:Working,...read:number[])=>({...frame,work:withRows(work,rowOf("s",digits,{read}))});
  step("text","Read "+n+" as text","Each character now represents a digit.",{n,size:s.length},
    show(calculate('s = "' + s + '"',undefined,palindrome?"Check the ends":"Read the first digit")));
  for(let i=0;i<s.length;i++){
   if(palindrome){
    if(i>=s.length-1-i)break;
    const j=s.length-1-i,match=s[i]===s[j];
    step("test","Compare "+s[i]+" and "+s[j],"Opposite positions must agree.",{i,j},{...show(check("if",s[i]+" ≠ "+s[j],!match,"Return false",i+1<j-1?"Move inward":"Finish checking"),i,j),question:either("Will these digits match?",match)});
    if(!match)return done("false","One mismatch is enough.",{i,j},show(calculate("return false","Digits differ"),i,j),"miss");
   }else{
    const before=total;total+=Number(s[i]);step("add","Read "+s[i],"Convert the character to its numeric value before adding.",{i,total},{...show(calculate(before+" + "+s[i],"total = "+total,i+1<s.length?"Next digit":"Return the sum",i+1<s.length),i),question:["What does total become?",total]});
   }
  }
  done(palindrome?"true":total,palindrome?"All opposite characters agree.":"All characters contributed.",{size:s.length},show(calculate(palindrome?"return true":"return "+total,palindrome?"All pairs match":"Sum of digits")));
 }));
}

if(!("rows" in merge))throw new Error("Merge sort requires its source rows.");
const mergeLesson=lesson({
 id:"merge-sort",name:"Merge Sort",concept:"sorting-logic",difficulty:"Intermediate",
 description:"Combine adjacent sorted groups into one ordered array. Begin with groups of one and double their width each round.",
 constraints:vector,returns:"The input values sorted from smallest to largest.",presets:[sample("Uneven halves",[7,3,4,1,6]),sample("Ties",[2,1,2]),sample("Empty",[])],
 alternatives:["Choose the larger available value first.","Compare only the final two positions."],
 bug:fault("Merge in the wrong direction","test","a[l] <= a[r]","a[l] >= a[r]","The smaller front must be copied first so the output stays in ascending order.")
},solution(merge.title,merge.idea,merge.time,merge.timeWhy,merge.space,merge.spaceWhy,merge.rows,
 (a,k,bug,step,done)=>{const m=makeMerge(bug);if("play" in m)m.play(a,k,step,done);},"Optimal time"),simpleSort("bubble"));

const colors=lesson({
 id:"sort-colors",name:"Sort Three Colors",concept:"sorting-logic",
 description:"Group the three color codes so all zeros come first, then ones, then twos. Try doing it with one pass through the unknown region.",
 constraints:["0 to 24 entries.","Use only the codes 0, 1 and 2."],returns:"All codes in ascending order with their original counts.",
 presets:[sample("Mixed",[2,0,2,1,1,0]),sample("No ones",[2,0]),sample("One color",[1,1]),sample("Empty",[])],
 alternatives:["Move forward after swapping with the unknown right edge.","Send ones to the left of all zeros."],
 bug:fault("Group ones on the left","zero","== 0","== 1","Ones belong in the middle. The left region should contain only zeros.")
},solution("Three-way partition","Keep zeros on the left, twos on the right and examine each unknown position.",
 "O(n)","Each iteration shrinks the unknown region by one, so at most n iterations run.","O(1)",fixed,
 [mutable("colors"),length,assign("lo","lo","0"),assign("i","i","0"),assign("hi","hi","n - 1"),loop("scan","i <= hi"),
 branch("zero","a[i] == 0"),swap("a[i]","a[lo]"),stmt("left","lo += 1"),stmt("pass","i += 1"),stmt("again","continue"),close("endZero"),
 branch("two","a[i] == 2"),{...swap("a[i]","a[hi]"),id:"rightSwap"},stmt("right","hi -= 1"),stmt("stay","continue"),close("endTwo"),stmt("skip","i += 1"),close("endScan"),ret("a"),close()],
 (a,_,bug,step,done)=>{
  let lo=0,i=0,hi=a.length-1;
  step("hi","Start with every code unknown","The outer groups both start empty.",{lo,i,hi});
  while(i<=hi){
   const left=a[i]===(bug?1:0),two=a[i]===2,frame:Frame={at:{lo,i,hi},kind:"compare"};
   step("zero","Inspect code "+a[i],"Zero goes left, two goes right and one stays in the middle.",{i,lo,hi},{...frame,question:either("Does this code enter the left group?",left)});
   if(left||two){
    const j=left?lo:hi;[a[i],a[j]]=[a[j],a[i]];
    step(left?"swap":"rightSwap","Exchange "+i+" and "+j,left?"The earlier position is settled. Both left pointers can advance.":"Check the arriving code next. It came from the unknown region.",{lo,i,hi},{mark:[i,j],kind:"swap"});
    if(left){lo++;i++;}else hi--;
   }else {i++;step("skip","Advance past the middle code","This position already belongs between the two outer groups.",{lo,i,hi});}
  }
  done(a,"Every position now belongs to a group.",{lo,i,hi});
 }),
 method("Alternative","Count and rewrite","Count each code, then write the required number of copies.",
 "O(n)","Count n values and write n values in a second pass.","O(1)","The frequency table has exactly three entries.",
 [mutable("countColors"),length,buffer("alloc","count","3"),times("first","i","0","n"),stmt("add","count[a[i]] += 1"),close("endFirst"),assign("init","p","0"),times("color","c","0","3"),times("copies","j","0","count[c]"),stmt("put","a[p] = c"),stmt("advance","p += 1"),close("endCopies"),close("endColor"),ret("a"),close()],
 (a,_,step,done)=>{
  const count=[0,0,0];let p=0;const view=()=>({structure:sequence("Copies by color",count)});
  step("alloc","Make three counters","Only three different codes are possible.",{p},view());
  a.forEach((c,i)=>{count[c]++;step("add","Count a "+c,"Its frequency determines how many copies to write.",{i,c},{...view(),at:{i}});});
  count.forEach((copies,c)=>{for(let j=0;j<copies;j++){a[p]=c;step("put","Write "+c,"All smaller codes were already written.",{p,c,j},{...view(),at:{p},question:["Which color goes here?",c]});p++;}});
  done(a,"Each color appears exactly as often as before.",{p},view());
 }));

const insert=lesson({
 id:"search-insert",name:"Search Insert Position",description:"Find the first position where a new target can be inserted without breaking ascending order. Place it before equal values.",
 constraints:["0 to 24 sorted integers.","The target may be missing or repeated."],returns:"An insertion index from 0 through the array length.",
 presets:[sample("Gap",[1,3,5,6],4),sample("Repeated",[2,2,4],2),sample("At end",[1,3],9),sample("Empty",[],2)],
 parameterLabel:"Target",concept:"search-invariants",alternatives:["Move past every equal value.","Return −1 for a missing target."],
 bug:fault("Skip equal values","test"," < target"," <= target","An equal position is a possible answer. Keep it on the right boundary.")
},solution("Lower bound","Keep the first position at least as large as the target inside the two boundaries.",
 "O(log n)","Each midpoint comparison removes at least half of the remaining interval.","O(1)",fixed,
 [fn("insertAt","int","int[] a, int target"),length,assign("init","low","0"),assign("limit","high","n"),loop("loop","low < high"),
 stmt("middle","int mid = (low + high) / 2","mid = (low + high) // 2","int mid = (low + high) / 2","const mid = Math.floor((low + high) / 2)"),
 branch("test","a[mid] < target"),stmt("right","low = mid + 1"),stmt("again","continue"),close("endTest"),stmt("left","high = mid"),close("endLoop"),ret("low"),close()],
 (a,target,bug,step,done)=>{
  let low=0,high=a.length;
  const range=()=>low<high?{start:low,end:high-1,kind:"search" as const}:undefined;
  step("limit","Allow insertion at the end","The right boundary starts one position beyond the last value.",{low,high,target},{range:range()});
  while(low<high){
   const mid=Math.floor((low+high)/2),right=bug?a[mid]<=target:a[mid]<target;
   step("middle","Examine the middle value","Halve the interval by testing "+a[mid]+" against "+target+".",{low,high,mid,target},{at:{low,mid,high},range:range(),question:["Which index is the midpoint?",mid]});
   if(right)low=mid+1;else high=mid;
   step(right?"right":"left","Move the "+(right?"lower":"upper")+" boundary",right?"Discard positions through the midpoint.":"Keep this position as a possible insertion point.",{low,high,mid,target},{range:range(),at:{low,high}});
  }
  done(low,"The boundaries agree. Insert at position "+low+".",{low,high,target});
 }),
 method("Brute force","Check each position","Stop at the first value equal to or larger than the target.","O(n)","An insertion at the end needs n comparisons.","O(1)",fixed,
 [fn("place","int","int[] a, int target"),length,times("loop","i","0","n"),branch("test","a[i] >= target"),ret("i","match"),close("endTest"),close("endLoop"),ret("n"),close()],
 (a,target,step,done)=>{
  step("length","Read the length","Insertion after the last value is allowed.",{n:a.length,target});
  for(let i=0;i<a.length;i++){
   step("test","Check position "+i,"Stop before an equal or larger value.",{i,target},{at:{i},range:{start:i,end:a.length-1,kind:"search"},question:either("Can we stop here?",a[i]>=target)});
   if(a[i]>=target)return done(i,"Earlier values are all smaller.",{i,target},{},"match");
  }
  done(a.length,"Append after all smaller values.",{n:a.length,target});
 }));
export const foundations=[digits(false),digits(true),colors,mergeLesson,insert];
