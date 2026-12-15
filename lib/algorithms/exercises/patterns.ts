import {exercise,fn,row,stmt,assign,ret,branch,times,loop,close,length,sample,sequence,fault} from "./kit.ts";
import type {Range} from "../types.ts";
const reverse=exercise({
 id:"reverse-array",name:"Reverse an Array In Place",description:"Reverse the order of an integer array. The first element becomes the last, the second becomes the second to last, and so on.",
 constraints:["0 to 24 integers","Follow-up · Can you reverse the array in place with constant extra space?"],returns:"The array in reverse order.",
 presets:[sample("Odd length",[1,2,3,4,5]),sample("Even length",[4,9,3,1]),sample("Empty",[])],concept:"two-pointer-search",
 intuition:"The values outside the two pointers are already in their final positions.",time:"O(n)",space:"O(1)",complexityNote:"At most floor(n / 2) swaps are required. Only the indices and one temporary value are stored.",
 technique:"Exchange the two endpoints and move both pointers inward.",alternatives:["Sort the array by value.","Swap only the first two values."],
 rows:[row("signature","static int[] reverseArray(int[] a) {","def reverseArray(a):","vector<int>& reverseArray(vector<int>& a) {","function reverseArray(a) {"),length,
 stmt("init","int l = 0, r = n - 1","l, r = 0, n - 1","int l = 0, r = n - 1","let l = 0, r = n - 1"),
 loop("loop","l < r"),stmt("swap","int t = a[l]; a[l] = a[r]; a[r] = t","a[l], a[r] = a[r], a[l]","swap(a[l], a[r])","[a[l], a[r]] = [a[r], a[l]]"),
 stmt("move","l++; r--","l, r = l + 1, r - 1"),close("loopEnd"),ret("a"),close()],
 bug:fault("Skip the last element","init","n - 1","n - 2","Start at n − 1 to include the last element in the reversal.")
},(a,_,bug,emit,done)=>{
 let l=0,r=a.length-(bug?2:1),swaps=0;
 emit("init","Point to the endpoints","The values at opposite ends exchange places.",{l,r,swaps},{at:{l,r}});
 while(l<r){
  [a[l],a[r]]=[a[r],a[l]];swaps++;emit("swap","Swap indices "+l+" and "+r,"These two positions have reached their final values.",{l,r,swaps},{at:{l,r},kind:"swap",question:["Which value will occupy the left pointer after the swap?",a[l]]});
  l++;r--;emit("move","Move inward","Only the positions between the pointers still need attention.",{l,r,swaps},{at:{l,r}});
 }
 done(a,"No pair of positions remains to be exchanged.",{l,r,swaps});
});

const zeroes=exercise({
 id:"move-zeroes",name:"Move Zeroes to the End",description:"Move every zero to the end of the array while preserving the original order of all nonzero values.",
 constraints:["0 to 24 integers","Preserve the relative order of nonzero values."],returns:"The updated array with all zeroes at the end.",
 presets:[sample("Mixed values",[0,1,0,3,12]),sample("All zeroes",[0,0,0]),sample("No zeroes",[-5,2,7]),sample("Empty",[])],concept:"two-pointer-search",
 intuition:"Positions before write contain the nonzero values already encountered, in their original order.",time:"O(n)",space:"O(1)",complexityNote:"One scan copies nonzero values forward. A second pass fills only the leftover positions. Two indices use constant space.",
 technique:"Copy nonzero values forward, then fill the remaining slots with zero.",alternatives:["Sort the values in descending order.","Remove negative values as well."],
 rows:[row("signature","static int[] moveZeroes(int[] a) {","def moveZeroes(a):","vector<int>& moveZeroes(vector<int>& a) {","function moveZeroes(a) {"),length,assign("init","write","0"),
 times("scan","read","0","n"),branch("test","a[read] != 0"),stmt("copy","a[write] = a[read]"),stmt("advance","write += 1"),close("ifEnd"),close("scanEnd"),
 loop("loop","write < n"),stmt("fill","a[write] = 0"),stmt("next","write += 1"),close("loopEnd"),ret("a"),close()],
 bug:fault("Drop negative values","test"," != "," > ","Negative numbers are nonzero. Testing only for positive values loses valid elements.")
},(a,_,bug,emit,done)=>{
 let write=0;emit("init","Start the write index at zero","The next nonzero value belongs at the first available position.",{write},{at:{write}});
 for(let read=0;read<a.length;read++){
  const keep=bug?a[read]>0:a[read]!==0;
  emit("test","Inspect "+a[read],keep?"Preserve this value.":"Skip this position and leave the write index unchanged.",{read,write},{at:{read,write},kind:"compare",question:["Will this value be copied? Enter 1 for yes, 0 for no.",Number(keep)]});
  if(keep){a[write]=a[read];emit("copy","Copy to index "+write,"Writing only at or behind read protects unvisited values.",{read,write},{at:{read,write}});write++;emit("advance","Advance write","The preserved prefix has gained one value.",{read,write});}
 }
 while(write<a.length){
  a[write]=0;emit("fill","Write a zero at index "+write,"Every nonzero value has already been copied.",{write},{at:{write},question:["Which index is filled with zero next?",write]});
  write++;emit("next","Move to the next slot","Continue until the entire suffix is zero.",{write});
 }
 done(a,"The nonzero prefix and the zero suffix are complete.",{write});
});

const pivot=exercise({
 id:"pivot-index",name:"Find the Pivot Index",description:"Find the first index whose left-side sum equals its right-side sum. Exclude the pivot value itself from both sides. An empty side has sum zero.",
 constraints:["0 to 24 integers","Values may be negative. Use the earliest valid index."],returns:"The pivot’s zero-based index, or −1 if none exists.",
 presets:[sample("Balanced sides",[1,7,3,6,5,6]),sample("Left boundary",[2,1,-1]),sample("No pivot",[1,2,3]),sample("Empty",[])],concept:"prefix-sums",
 intuition:"The total equals the sum to the left, the pivot value, and the sum to the right.",time:"O(n)",space:"O(1)",complexityNote:"One pass finds the total. A second updates the left sum and derives the right sum in constant time per position.",
 technique:"Subtract the left sum and current value from the total.",alternatives:["Compare just the two neighboring values.","Assume the middle index is balanced."],
 rows:[fn("pivotIndex","int"),length,assign("init","total","0","long"),times("totalLoop","i","0","n"),stmt("sum","total += a[i]"),close("totalEnd"),
 assign("left","left","0","long"),times("scan","i","0","n"),assign("right","right","total - left - a[i]","long"),
 branch("compare","left == right"),ret("i","found"),close("ifEnd"),stmt("update","left += a[i]"),close("scanEnd"),ret("-1"),close()],
 bug:fault("Include the pivot on the right","right"," - a[i]","","Exclude the current value from both sides by subtracting it from the total.")
},(a,_,bug,emit,done)=>{
 let total=0,left=0;emit("init","Prepare to sum the array","The total will let us recover each right sum without rescanning.",{total});
 a.forEach((v,i)=>{total+=v;emit("sum","Include "+v,"Accumulate the sum of all elements.",{i,total},{at:{i},question:["What will the total become?",total]});});
 emit("left","Start with an empty left side","There are no positions before index zero.",{total,left});
 for(let i=0;i<a.length;i++){
  const right=total-left-(bug?0:a[i]);
  emit("right","Compute the right sum","Subtract the left prefix"+(bug?" only.":" and the pivot value from the total."),{i,total,left,right},{at:{i},question:["What is the sum to the right of index "+i+"?",right]});
  if(left===right)return done(i,"Both sides have sum "+left+". This is the first such position.",{i,left,right},{at:{i},kind:"found"},"found");
  left+=a[i];emit("update","Expand the left side","The current value belongs to the left of the next potential pivot.",{i,total,left},{at:{i}});
 }
 done(-1,"No index balanced the two sides.",{left,total});
});

const subarrays=exercise({
 id:"subarray-count",name:"Count Subarrays With a Given Sum",description:"Count the nonempty contiguous subarrays whose sum equals the target. Count different starting or ending positions separately, even when their values are identical.",
 constraints:["0 to 24 signed integers","The target can be negative or zero. Overlapping ranges count separately."],returns:"The number of matching contiguous ranges.",
 parameterLabel:"Target sum",difficulty:"Intermediate",presets:[sample("Overlapping",[1,1,1],2),sample("Repeated totals",[0,0,0],0),sample("Negative values",[2,-2,3,0],3),sample("Empty",[],0)],
 concept:"prefix-sums",intuition:"At each end position, every earlier prefix equal to sum − target starts a matching subarray.",
 time:"O(n) expected",space:"O(n)",complexityNote:"There are n prefix updates and expected constant-time hash lookups. The table stores up to n + 1 distinct prefix sums.",
 technique:"Count earlier occurrences of the current prefix minus the target.",alternatives:["Ignore prefixes that repeat.","Sort the array before counting contiguous ranges."],
 rows:[fn("countRanges","int","int[] a, int target"),
 stmt("init","Map<Long,Integer> seen = new HashMap<>(); seen.put(0L, 1)","seen = {0: 1}","unordered_map<long long,int> seen = {{0, 1}}","const seen = new Map([[0, 1]])"),
 assign("sum","sum","0","long"),assign("count","count","0"),row("loop","for (int x : a) {","for x in a:","for (int x : a) {","for (const x of a) {"),
 stmt("add","sum += x"),stmt("match","count += seen.getOrDefault(sum - target, 0)","count += seen.get(sum - target, 0)","count += seen[sum - target]","count += seen.get(sum - target) ?? 0"),
 stmt("save","seen.put(sum, seen.getOrDefault(sum, 0) + 1)","seen[sum] = seen.get(sum, 0) + 1","seen[sum]++","seen.set(sum, (seen.get(sum) ?? 0) + 1)"),close("loopEnd"),ret("count"),close()],
 bug:fault("Look up the wrong prefix","match","sum - target","sum + target","The range sum equals the current prefix minus an earlier prefix. Look up sum − target.")
},(a,target,bug,emit,done)=>{
 let sum=0,count=0;const seen=new Map([[0,1]]);const frame=()=>sequence("Prefix sum → frequency",[...seen.values()],"table",[...seen.keys()].map(String));
 emit("init","Seed the empty prefix","Prefix zero has occurred once, before index 0. This counts ranges starting at the first element.",{sum,count,target},{structure:frame()});
 a.forEach((v,i)=>{
  sum+=v;const needed=bug?sum+target:sum-target;emit("add","Extend the prefix to "+sum,"The new prefix includes index "+i+".",{i,sum,count,target},{at:{i},structure:frame(),question:["What is the new prefix sum?",sum]});
  const hits=seen.get(needed)??0;count+=hits;
  emit("match","Find "+hits+" matching starts","There are "+hits+" earlier occurrences of "+needed+".",{i,sum,count,target,needed},{at:{i},structure:frame(),question:["How many new ranges end here?",hits]});
  seen.set(sum,(seen.get(sum)??0)+1);emit("save","Record the current prefix","Store it after looking up matches so the range cannot be empty.",{i,sum,count,target},{structure:frame()});
 });
 done(count,"Every nonempty range was counted at its unique end position.",{count,target},{structure:frame()});
});

function windowExercise(even:boolean){
 const metric=(index:string)=>even?"(a["+index+"] % 2 == 0 ? 1 : 0)":"a["+index+"]";
 const py=(index:string)=>even?"int(a["+index+"] % 2 == 0)":metric(index);
 const id=even?"window-evens":"minimum-window";
 return exercise({
 id,name:even?"Most Even Values in a Window":"Minimum Window Sum",
 description:even?"Look at every block of k consecutive elements. Count the even numbers in each block, including zero, and return the largest count.":"Find the smallest sum of any k consecutive values. Consecutive windows can overlap. A window must include all k values.",
 constraints:["1 to 24 integers","1 ≤ k ≤ array length. Every window must contain exactly k elements."],
 returns:even?"The maximum number of even values in any window.":"The minimum sum among all full windows.",
 parameterLabel:"Window size (k)",presets:[sample("Mixed values",[3,2,4,1,-2,6],3),sample("Single element windows",[5,-4,2],1),sample("Entire array",[7,0,3],3)],
 concept:"window-updates",intuition:"The running "+(even?"count":"sum")+" represents only the k positions in the current window.",time:"O(n)",space:"O(1)",
 complexityNote:"The first window takes k visits. Every later shift removes one contribution and adds one, using a fixed number of variables.",
 technique:even?"Subtract the outgoing parity indicator and add the incoming one.":"Remove the old left value and add the new right value.",
 alternatives:["Keep adding values after they leave the window.","Sort the values before forming windows."],
 rows:[fn(even?"mostEvens":"minimumWindow",even?"int":"long","int[] a, int k"),length,assign("init","current","0",even?"int":"long"),
 times("build","i","0","k"),stmt("add","current += "+metric("i"),"current += "+py("i")),close("buildEnd"),
 assign("best","best","current",even?"int":"long"),times("slide","i","k","n"),stmt("remove","current -= "+metric("i - k"),"current -= "+py("i - k")),
 stmt("incoming","current += "+metric("i"),"current += "+py("i")),branch("test",even?"current > best":"current < best"),stmt("update","best = current"),close("ifEnd"),close("loopEnd"),ret("best"),close()],
 bug:fault("Add the outgoing contribution","remove","-=","+=","The item leaving the window must be subtracted. Adding it counts it twice.")
 },(a,k,bug,emit,done)=>{
  const contribution=(v:number)=>even?Number(v%2===0):v;
  const range=(start:number,end:number):Range|undefined=>start<=end?{start,end,kind:"window"}:undefined;
  let current=0;emit("init","Start with an empty window","Compute the first full window before setting a baseline.",{current,k});
  for(let i=0;i<k;i++){current+=contribution(a[i]);emit("add","Include index "+i,"This value contributes "+contribution(a[i])+".",{i,current,k},{at:{i},kind:"incoming",range:range(0,i),question:["What will the running "+(even?"count":"total")+" become?",current]});}
  let best=current;emit("best","Use the first full window","Only a complete window can set the starting answer.",{best,current,k},{range:range(0,k-1)});
  for(let i=k;i<a.length;i++){
   const start=i-k+1;current+=(bug?1:-1)*contribution(a[i-k]);
   emit("remove","Remove index "+(i-k),bug?"The variant adds the outgoing contribution.":"This item no longer belongs to the window.",{i,current,k,best},{at:{out:i-k},kind:"outgoing",range:range(start,i-1)});
   current+=contribution(a[i]);emit("incoming","Include index "+i,"The window contains exactly "+k+" entries again.",{i,current,k,best},{at:{in:i},kind:"incoming",range:range(start,i),question:["What is the new window "+(even?"count":"sum")+"?",current]});
   const better=even?current>best:current<best;emit("test","Compare "+current+" with "+best,better?"The new window improves the result.":"Keep the best previous result.",{i,current,k,best},{range:range(start,i)});
   if(better){best=current;emit("update","Record the new best","This is the best complete window so far.",{i,current,k,best},{range:range(start,i)});}
  }
  done(best,"All complete windows have been checked.",{best,k,current},{range:range(a.length-k,a.length-1)});
 });
}
export const patterns=[reverse,zeroes,pivot,subarrays,windowExercise(false),windowExercise(true)];
