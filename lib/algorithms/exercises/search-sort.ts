import {calculate,check} from "../working.ts";
import {exercise,fn,row,stmt,assign,ret,branch,times,loop,close,length,sample,sequence,fault} from "./kit.ts";
import type {Range} from "../types.ts";

const factorial=exercise({
 id:"factorial",name:"Factorial by Recursion",description:"Compute n!, the product of the integers from 1 through n. The product of no numbers is 1, so 0! equals 1.",
 constraints:["Enter a single integer from 0 to 12.","This bound keeps the result within a signed 32-bit integer."],returns:"The product of the integers from 1 through n, or 1 for n = 0.",
 presets:[sample("Five",[5]),sample("Zero",[0]),sample("One",[1])],
 intuition:"Each pending call waits for the factorial of one smaller integer.",concept:"recursion-stack",
 time:"O(n)",space:"O(n)",complexityNote:"The function makes n + 1 calls. At the deepest point, earlier calls are waiting for a result.",
 technique:"Multiply by the result of a smaller call until reaching zero.",alternatives:["Add the decreasing arguments instead of multiplying.","Stop only after the argument starts increasing."],
 rows:[fn("factorial","int","int n"),branch("call","n == 0"),ret("1","base"),close("ifEnd"),ret("n * factorial(n - 1)"),close()],
 bug:fault("Use zero as the base result","base","1","0","Multiplying by zero erases every pending product. The empty product is one.")
},([n],_,bug,emit,done)=>{
 const stack:number[]=[];const frame=()=>sequence("Pending calls",stack.map(x=>x+"!"),"stack");
 function solve(x:number):number{
  stack.push(x);emit("call","Enter "+x+"!",x?"A smaller call will supply the remaining product.":"Zero is the stopping case.",{n:x,depth:stack.length},{structure:frame(),work:check("if",x+" == 0",x===0,"Return "+(bug?0:1),x?"Call "+(x-1)+"!":"Call again"),question:["What will the next call’s argument be?",x]});
  const smaller=x?solve(x-1):undefined;
  const value=smaller===undefined?(bug?0:1):x*smaller;stack.pop();
  const work=x?calculate(x+" × "+smaller,"return "+value,x===n?undefined:"Resume "+(x+1)+"!"):
    calculate("return "+value,undefined,n?"Resume 1!":undefined);
  const why=x?"Multiply "+x+" by the value returned from the smaller call.":"The factorial of zero is one.";
  const vars={n:x,returned:value,depth:stack.length};
  if(x===n)done(value,why,vars,{structure:frame(),work},x?"done":"base");
  else emit(x?"done":"base","Return "+value,bug?"The changed base case affects this product.":why,vars,{structure:frame(),work,question:["What value will this call return?",value]});
  return value;
 }
 solve(n);
});

const count=exercise({
 id:"recursive-count",name:"Count a Target Recursively",description:"Count every occurrence of a target integer. Repeated matches each count once. If there are no matches, return 0.",
 constraints:["0 to 24 integers","The target is a signed integer. The initial index is 0."],returns:"The number of positions equal to the target.",
 parameterLabel:"Target",presets:[sample("Three matches",[4,2,4,1,4],4),sample("Missing",[6,8],2),sample("Empty array",[],0)],
 intuition:"The result at index i counts matches from i through the last element.",concept:"recursion-stack",
 time:"O(n)",space:"O(n)",complexityNote:"A new call handles each element and the empty suffix. The deepest call stack contains n + 1 frames.",
 technique:"Combine a suffix count with a single match indicator.",alternatives:["Stop at the first match.","Count distinct array values."],
 rows:[fn("countTarget","int","int[] a, int target, int i"),branch("call","i == a.length","i == len(a)","i == (int)a.size()"),ret("0","base"),close("ifEnd"),
 stmt("tail","int tail = countTarget(a, target, i + 1)","tail = countTarget(a, target, i + 1)","int tail = countTarget(a, target, i + 1)","const tail = countTarget(a, target, i + 1)"),
 ret("tail + (a[i] == target ? 1 : 0)","done","tail + (1 if a[i] == target else 0)"),close()],
 bug:fault("Count nonmatching values","done","==","!=","The increment belongs to matches. Inverting the equality counts all other values.")
},(a,target,bug,emit,done)=>{
 const stack:number[]=[];const frame=()=>sequence("Pending calls · starting indices",stack,"stack");
 function solve(i:number):number{
  stack.push(i);emit("call","Inspect suffix "+i,"Reaching the array length means there are no more elements.",{i,target,depth:stack.length},{at:i<a.length?{i}:{},structure:frame(),question:["How deep will the stack be after entering this call?",stack.length]});
  if(i===a.length){stack.pop();if(!i)done(0,"An empty array has no matches.",{target,i},{structure:frame()},"base");else emit("base","Return zero","An empty suffix contributes no matches.",{i,target,returned:0},{structure:frame()});return 0;}
  const tail=solve(i+1),hit=(a[i]===target)!==bug;const value=tail+Number(hit);stack.pop();
  const vars={i,target,tail,returned:value},why="The suffix returned "+tail+". "+(hit?"Add one for this position.":"Keep that count.");
  if(!i)done(value,why,vars,{structure:frame()});
  else emit("done","Return "+value,why,vars,{at:{i},structure:frame(),question:["What count will this suffix return?",value]});
  return value;
 }
 solve(0);
});

const sorted=(end:number):Range=>({start:0,end,kind:"sorted"});
const selection=exercise({
 id:"selection-sort",name:"Selection Sort",description:"Sort the array in ascending order. Compare swapping immediately with choosing a single minimum per pass. Then see how merging changes the number of comparisons.",
 constraints:["0 to 24 integers","Duplicates are allowed. Try sorting in place first."],returns:"The array in nondecreasing order.",
 presets:[sample("Mixed values",[7,3,5,2,6]),sample("Duplicates",[2,1,2]),sample("Sorted",[1,2,3]),sample("Empty",[])],
 intuition:"Before pass i, the first i positions hold the i smallest values in sorted order.",concept:"sorting-logic",
 time:"O(n²)",space:"O(1)",complexityNote:"Each pass scans the remaining suffix. The comparisons add up to n(n − 1)/2. A few indices suffice.",
 technique:"Select the smallest remaining value for each position.",alternatives:["Stop at the first smaller value without checking the rest.","Only compare each pair once from left to right."],
 rows:[row("signature","static int[] selectionSort(int[] a) {","def selectionSort(a):","vector<int>& selectionSort(vector<int>& a) {","function selectionSort(a) {"),length,times("outer","i","0","n - 1"),assign("init","best","i"),times("inner","j","i + 1","n"),
 branch("test","a[j] < a[best]"),stmt("keep","best = j"),close("ifEnd"),close("innerEnd"),
 stmt("swap","int t = a[i]; a[i] = a[best]; a[best] = t","a[i], a[best] = a[best], a[i]","swap(a[i], a[best])","[a[i], a[best]] = [a[best], a[i]]"),close("loopEnd"),ret("a"),close()],
 bug:fault("Choose the maximum instead","test"," < "," > ","Selecting the largest element for the leftmost position creates descending order.")
},(a,_,bug,emit,done)=>{
 let comparisons=0,swaps=0;emit("length","Start with the whole array","The sorted prefix begins empty.",{n:a.length,comparisons,swaps});
 for(let i=0;i<a.length-1;i++){
  let best=i;const range=i?sorted(i-1):undefined;
  emit("init","Start pass "+(i+1),"Treat the first remaining position as the initial candidate.",{i,best,comparisons,swaps},{at:{i},range});
  for(let j=i+1;j<a.length;j++){
   const better=bug?a[j]>a[best]:a[j]<a[best];
   emit("test","Compare "+a[j]+" and "+a[best],"Keep the index of the "+(bug?"largest":"smallest")+" value checked in this pass.",{i,j,best,comparisons:++comparisons,swaps},{at:{best,j},kind:"compare",range,question:["Which index will be the best candidate after the comparison?",better?j:best]});
   if(better){best=j;emit("keep","Remember index "+j,"This value beats the previous candidate.",{i,j,best,comparisons,swaps},{at:{best},range});}
  }
  if(i!==best)swaps++;
  [a[i],a[best]]=[a[best],a[i]];
  emit("swap","Place "+a[i]+" at index "+i,"This position is now fixed.",{i,best,comparisons,swaps},{at:{i,best},kind:"swap",range:sorted(i)});
 }
 done(a,"The remaining suffix has at most one item.",{comparisons,swaps},{range:a.length?sorted(a.length-1):undefined});
});

const insertion=exercise({
 id:"insertion-sort",name:"Insertion Sort",description:"Sort the values in ascending order. Compare two ways to insert each item into a sorted prefix, then try merging sorted runs.",
 constraints:["0 to 24 integers","Equal values keep their original order."],returns:"The array in nondecreasing order.",
 presets:[sample("Mixed values",[5,2,4,1,3]),sample("Already sorted",[1,2,3]),sample("Duplicates",[2,1,2,1]),sample("Empty",[])],
 intuition:"After each insertion, the prefix ending at that position is sorted.",concept:"sorting-logic",time:"O(n²)",space:"O(1)",
 complexityNote:"A reverse-sorted input can require a quadratic number of shifts. An already sorted array takes linear time. One key is held aside.",
 technique:"Shift larger prefix elements right and insert the held key.",alternatives:["Append every new element without checking order.","Discard the held key after the first shift."],
 rows:[row("signature","static int[] insertionSort(int[] a) {","def insertionSort(a):","vector<int>& insertionSort(vector<int>& a) {","function insertionSort(a) {"),length,times("outer","i","1","n"),
 stmt("hold","int key = a[i], j = i","key, j = a[i], i","int key = a[i], j = i","let key = a[i], j = i"),
 loop("test","j > 0 && a[j - 1] > key","j > 0 and a[j - 1] > key"),
 stmt("shift","a[j] = a[j - 1]"),stmt("move","j -= 1"),close("whileEnd"),stmt("place","a[j] = key"),close("outerEnd"),ret("a"),close()],
 bug:fault("Skip the first possible shift","test","j > 0","j > 1","Stopping at j = 1 prevents a small key from reaching the first position.")
},(a,_,bug,emit,done)=>{
 let shifts=0,comparisons=0;emit("length","Start with one sorted value","A single element is already in order.",{n:a.length,shifts,comparisons},{range:a.length?sorted(0):undefined});
 for(let i=1;i<a.length;i++){
  let j=i;const key=a[i],vars=()=>({i,j,key,shifts,comparisons});
  emit("hold","Hold "+key+" aside","Saving the key makes it safe to overwrite its former slot.",vars(),{at:{i},range:sorted(i-1),question:["Which value will be held aside?",key]});
  while(j>(bug?1:0)){
   comparisons++;const move=a[j-1]>key;
   emit("test","Compare the left neighbor with "+key,move?"The larger neighbor must move right.":"The key belongs after this neighbor.",vars(),{at:{j},mark:[j-1,j],kind:"compare"});
   if(!move)break;
   a[j]=a[j-1];shifts++;emit("shift","Shift "+a[j]+" one slot right","The held key is still safe outside the array.",vars(),{at:{j},mark:[j-1,j],kind:"swap"});
   j--;emit("move","Move the gap left","Check the next neighbor before inserting the key.",vars(),{at:{j}});
  }
  a[j]=key;emit("place","Insert "+key+" at index "+j,"The sorted prefix grows by one value.",vars(),{at:{j},range:sorted(i),question:["At which index will the held key be inserted?",j]});
 }
 done(a,"Every key has been inserted.",{shifts,comparisons},{range:a.length?sorted(a.length-1):undefined});
});

function boundary(first:boolean){
 const condition=first?"a[mid] < target":"a[mid] <= target";
 return exercise({
 id:first?"first-occurrence":"upper-bound",name:first?"First Occurrence":"Upper Bound",
 description:first?"Find the smallest index of the target in a sorted array. Return −1 if the target never appears.":"Find the first index whose value is strictly greater than the target. This is where the target could be inserted after all equal values. Return the array length if no greater value exists.",
 constraints:["0 to 24 integers in nondecreasing order","The target may be missing. Equal values are allowed."],
 returns:first?"The leftmost matching index, or −1.":"The first index with a larger value, or n.",
 parameterLabel:"Target",presets:[sample("Repeated target",[1,3,3,3,7,9],3),sample("Between values",[2,4,8],3),sample("After last",[1,2,3],9),sample("Empty",[],4)],
 intuition:"All indices below low fail the boundary condition. All indices at or above high satisfy it.",concept:"search-invariants",
 time:"O(log n)",space:"O(1)",complexityNote:"Each comparison halves a half-open interval. A constant number of indices describe the search.",
 technique:first?"Keep equality on the right side of the candidate boundary.":"Move past every value less than or equal to the target.",
 alternatives:["Stop on any midpoint equal to the target.","Change both boundaries by one regardless of the comparison."],
 rows:[fn(first?"firstOccurrence":"upperBound","int","int[] a, int target"),length,
 stmt("init","int low = 0, high = n","low, high = 0, n","int low = 0, high = n","let low = 0, high = n"),
 loop("loop","low < high"),stmt("mid","int mid = low + (high - low) / 2","mid = low + (high - low) // 2","int mid = low + (high - low) / 2","const mid = low + Math.floor((high - low) / 2)"),
 branch("test",condition),stmt("advance","low = mid + 1"),stmt("skip","continue"),close("ifEnd"),stmt("keep","high = mid"),close("loopEnd"),
 ...first?[ret("low < n && a[low] == target ? low : -1","done","low if low < n and a[low] == target else -1")]:[ret("low")],close()],
 bug:fault(first?"Skip equal values":"Stop before equal values","test",first?" < ":" <= ",first?" <= ":" < ",first?"The first equal value must remain a candidate. Do not skip it.":"An upper bound must be strictly greater. Move past equal values.")
 },(a,target,bug,emit,done)=>{
  let low=0,high=a.length,comparisons=0;
  const range=():Range|undefined=>low<high?{start:low,end:high-1,kind:"search"}:undefined;
  const state=()=>({low,high,target,comparisons});
  const bounds=()=>({low,high});
  emit("init","Use a half-open interval","Start at index 0 and let high sit one position beyond the last value.",state(),{at:bounds(),mark:[],range:range()});
  while(low<high){
   const mid=low+Math.floor((high-low)/2);
   emit("mid","Inspect midpoint "+mid,"Round the midpoint down to keep it inside the interval.",{...state(),mid},{at:{...bounds(),mid},mark:[mid],range:range(),question:["What is the next midpoint index?",mid]});
   const advance=(first!==bug)?a[mid]<target:a[mid]<=target;comparisons++;
   emit("test","Test "+a[mid]+" against "+target,advance?"The desired boundary is farther right.":"Keep this index as a possible boundary.",{...state(),mid},{at:{...bounds(),mid},mark:[mid],kind:"compare",range:range()});
   if(advance)low=mid+1;else high=mid;
   emit(advance?"advance":"keep",advance?"Advance low":"Move high left","The interval shrinks without repeating the midpoint.",state(),{at:bounds(),mark:[],range:range(),question:["What will the new "+(advance?"low":"high")+" index be?",advance?low:high]});
  }
  const value=first&&a[low]!==target?-1:low;
  done(value,first?"Check that the converged position actually contains the target.":"The insertion point follows all equal values.",state(),{mark:value>=0&&value<a.length?[value]:[],kind:"found"});
 });
}
export const searchSort=[factorial,count,selection,insertion,boundary(true),boundary(false)];
