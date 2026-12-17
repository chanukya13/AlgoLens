import { calculate, operand, rowOf, withRows } from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,buffer,either,fixed,vector,extreme,binary,interval} from "./kit.ts";

function prefix(splits:boolean){
 const last=splits?"n - 1":"n",v=splits?"count":"peak";
 return lesson({
  id:splits?"valid-splits":"highest-altitude",name:splits?"Count Valid Splits":"Highest Altitude",concept:"prefix-sums",
  description:splits?"Cut an array into a nonempty left and right part. Count how many cut positions give a left sum at least as large as the right sum.":"Start at height zero. Each value tells you how much you gain or lose on one leg of a trip. Find the highest point reached, including your starting point.",
  constraints:vector,returns:splits?"The number of valid cuts. Arrays shorter than two have none.":"The largest height reached, including 0.",
  presets:splits?[sample("Mixed",[10,4,-8,7]),sample("Equal halves",[1,1]),sample("Single",[2])]:[sample("Hills",[-5,1,5,0,-7]),sample("Downhill",[-1,-2]),sample("Empty",[])],
  alternatives:splits?["Allow the right side to be empty.","Ignore the cuts with equal sums."]:["Pick the largest individual gain.","Ignore the starting altitude."],
  bug:splits?fault("Exclude ties","test",">=",">","A cut with equal totals also qualifies."):fault("Reverse the gains","add","+=","-=","A positive gain must increase the current altitude.")
 },solution(splits?"Move the cut":"Running altitude",splits?"Use the total minus the current prefix to get the right sum.":"Add each gain to the previous height and remember the highest prefix.",
 "O(n)",splits?"One pass totals n values. The next tests n − 1 cuts in constant time each.":"Each of n gains needs one addition and a maximum check.","O(1)",fixed,
 [fn(splits?"splits":"altitude",splits?"int":"long"),length,...(splits?[assign("all","total","0","long"),times("sum","j","0","n"),stmt("acc","total += a[j]"),close("endSum")]:[]),
 assign("init","left","0","long"),assign("zero",v,"0",splits?"int":"long"),times("loop","i","0",last),stmt("add","left += a[i]"),
 ...(splits?[branch("test","left >= total - left"),stmt("keep","count += 1"),close("endTest")]:[extreme("peak","peak","left")]),close("endLoop"),ret(v),close()],
 (a,_,bug,step,done)=>{
  let total=0,left=0,answer=0;
  if(splits)a.forEach((x,j)=>{total+=x;step("acc","Build the whole sum","Later, subtracting a prefix gives its remaining suffix.",{j,total},{at:{j}});});
  step("zero",splits?"Start with zero valid cuts":"Start at sea level",splits?"Both parts need at least one element.":"Zero counts even if the entire trip goes downhill.",{left,[v]:0});
  for(let i=0;i<a.length-Number(splits);i++){
   left+=!splits&&bug?-a[i]:a[i];const right=total-left;
   const frame={at:{i},range:interval(0,i)};
   step("add","Extend the prefix through "+i,"Include "+a[i]+" exactly once.",{i,left,[v]:answer},{...frame,question:["What is the new prefix total?",left]});
   const valid=bug?left>right:left>=right;
   answer=splits?answer+Number(valid):Math.max(answer,left);
   step(splits?valid?"keep":"test":"peak",splits?"Compare "+left+" with "+right:"Compare with the highest point",splits?"The right half totals "+total+" minus "+left+".":"A new high must beat the entire previous route.",{i,left,...(splits?{right}:{}),[v]:answer},frame);
  }done(answer,splits?"All nonempty splits have been checked.":"No earlier point was higher.",{[v]:answer});
 }),
 method("Brute force","Recompute each prefix","Start the sums again for each possible endpoint.","O(n²)","For up to n endpoints the inner scans may touch all n entries.","O(1)",fixed,
 [fn("rescan",splits?"int":"long"),length,assign("zero",v,"0",splits?"int":"long"),times("outer","i","0",last),assign("init","left","0","long"),times("inner","j","0","i + 1"),stmt("add","left += a[j]"),close("endInner"),
 ...(splits?[assign("reset","right","0","long"),times("suffix","j","i + 1","n"),stmt("acc","right += a[j]"),close("endSuffix"),branch("test","left >= right"),stmt("keep","count += 1"),close("endTest")]:[extreme("peak","peak","left")]),close("endOuter"),ret(v),close()],
 (a,_,step,done)=>{
  let result=0;step("zero","Start with zero","No endpoint has been checked.",{[v]:0});
  for(let i=0;i<a.length-Number(splits);i++){
   let left=0,right=0;
   for(let j=0;j<(splits?a.length:i+1);j++){if(j<=i)left+=a[j];else right+=a[j];step(j<=i?"add":"acc","Add index "+j,"Rebuild the sum for the current endpoint.",{i,j,left,...(splits?{right}:{})},{at:{i,j}});}
   result=splits?result+Number(left>=right):Math.max(left,result);
   step(splits?left>=right?"keep":"test":"peak","Evaluate this prefix","Use only the totals for this endpoint.",{i,[v]:result},{range:interval(0,i)});
  }done(result,"Every candidate has been checked.",{[v]:result});
 }));
}

const ranges=lesson({
 id:"range-sums",name:"Range Sums of Length k",description:"Return a total for every consecutive block of exactly k numbers. Use a prefix table to answer each range query with one subtraction.",
 constraints:["1 to 24 signed 32-bit integers.","Choose k from 1 through the length."],parameterLabel:"Window size (k)",returns:"The n − k + 1 sums in starting-index order.",
 concept:"prefix-sums",presets:[sample("Overlapping",[4,-2,5,1],2),sample("One item",[1,2],1),sample("Whole array",[3,-4,7],3)],
 alternatives:["Add the two prefix boundaries.","Subtract the prefix ending after the starting element."],
 bug:fault("Add the boundaries","answer"," - pre[i]"," + pre[i]","Subtract the earlier prefix to remove the values before the requested range.")
},solution("Subtract prefix totals","Subtract the prefix before the block from the prefix just after it.",
 "O(n)","Build n prefixes, then use a single subtraction for each of at most n ranges.","O(n)","The table stores n + 1 totals in addition to the output.",
 [fn("ranges","long[]","int[] a, int k"),length,buffer("init","pre","n + 1",true),times("scan","i","0","n"),stmt("add","pre[i + 1] = pre[i] + a[i]"),close("endScan"),buffer("out","out","n - k + 1",true),times("query","i","0","n - k + 1"),stmt("answer","out[i] = pre[i + k] - pre[i]"),close("endQuery"),ret("out"),close()],
 (a,k,bug,step,done)=>{
  const pre=[0],out:number[]=[],size=a.length-k+1;
  const view=()=>({structure:sequence("Prefix sums",pre)});
  const table=(read:number[]=[],write?:number,allocate=false)=>rowOf("pre",pre,{size:a.length+1,read,write,allocate});
  const result=(write?:number,allocate=false)=>rowOf("out",out,{size,write,allocate});
  step("init","Include the empty prefix","The first slot stores zero. Every input adds one more total.",{k},
    {...view(),work:withRows(calculate(`${a.length} + 1 = ${a.length+1} slots`),rowOf("a",a),table([],undefined,true))});
  a.forEach((x,i)=>{
   pre.push(pre[i]+x);
   const work=withRows(calculate(`${pre[i]} + ${operand(x)}`,`pre[${i+1}] = ${pre[i+1]}`),rowOf("a",a,{read:[i]}),table([i],i+1));
   step("add","Store prefix "+(i+1),"Add the highlighted input to the previous prefix.",{i,k,sum:pre[i+1]},
    {...view(),work,at:{i},question:["What total goes in the next prefix slot?",pre[i+1]]});
  });
  step("out","Create the result array",`Each block of ${k} values needs one answer. The first block starts at 0 and the last starts at ${size-1}.`,{k,size},
    {...view(),work:withRows(calculate(`${a.length} − ${k} + 1 = ${size} slots`),table(),result(undefined,true))});
  for(let i=0;i<size;i++){
   const sum=pre[i+k]+(bug?1:-1)*pre[i];out.push(sum);
   const work=withRows(calculate(`${pre[i+k]} ${bug?"+":"−"} ${operand(pre[i])}`,`out[${i}] = ${sum}`),table([i,i+k]),result(i));
   step("answer",`Write out[${i}]`,`Use pre[${i+k}] and pre[${i}] to get the sum from input index ${i} through ${i+k-1}.`,
     {i,k,sum},{...view(),work,range:interval(i,i+k-1),question:["What is this block's sum?",sum]});
  }
  done(out,"Each query reused the same table.",{k},{structure:sequence("Range totals",out),work:withRows(calculate("return out"),table(),result())});
 }),
 method("Brute force","Add every range","Restart the total at each start position.","O((n − k + 1) × k)","The n − k + 1 possible starts each require k additions.","O(1)","Only counters are needed beyond the required output.",
 [fn("rangesSlow","long[]","int[] a, int k"),length,buffer("out","out","n - k + 1",true),times("outer","i","0","n - k + 1"),times("inner","j","i","i + k"),stmt("add","out[i] += a[j]"),close("endInner"),close("endOuter"),ret("out"),close()],
 (a,k,step,done)=>{
  const out:number[]=[],size=a.length-k+1;
  const result=(write?:number,allocate=false)=>rowOf("out",out,{size,write,allocate});
  step("out","Reserve the result","Each complete range has one slot.",{k},
    {work:withRows(calculate(`${a.length} − ${k} + 1 = ${size} slots`),rowOf("a",a),result(undefined,true))});
  for(let i=0;i<size;i++){
   out.push(0);
   for(let j=i;j<i+k;j++){
    const before=out[i];
    out[i]+=a[j];
    const work=withRows(calculate(`${before} + ${operand(a[j])}`,`out[${i}] = ${out[i]}`),rowOf("a",a,{read:[j]}),result(i));
    step("add","Include "+a[j],"Overlapping positions are counted again for each new range.",{i,j,k,sum:out[i]},
      {work,structure:sequence("Totals",out),range:interval(i,i+k-1),at:{j}});
   }
  }
  done(out,"Each total includes exactly k values.",{k},{work:withRows(calculate("return out"),rowOf("a",a),result())});
 }));

function flexible(flip:boolean){
 const add=flip?"1 - a[r]":"a[r]",remove=flip?"1 - a[l]":"a[l]";
 const condition=flip?"score > k":"score >= k",initial=flip?"0":"n + 1";
 const update=extreme("update","best","r - l + 1",flip?"max":"min");
 const output=flip?ret("best"):ret("best > n ? 0 : best","done","0 if best > n else best");
 const args="int[] a, int k";
 const intro=flip?"Count the zeros inside the window. Each one costs one flip.":"Positive values mean adding on the right increases the sum and removing on the left decreases it.";
 const finish=flip?"The widest affordable window gives the longest run.":"If no window qualifies, the answer is zero.";
 return lesson({
  id:flip?"flip-ones":"shortest-window",name:flip?"Longest Ones With k Flips":"Minimum Size Subarray Sum",difficulty:"Intermediate",concept:"window-updates",
  description:flip?"Choose a consecutive block containing at most k zeros. Imagine flipping those zeros to ones. Find the longest run you can obtain.":"Given positive numbers, find the length of the shortest consecutive block whose sum reaches or exceeds a target.",
  constraints:flip?[binary[0],"0 ≤ k ≤ array length."]:["0 to 24 positive integers.","The target must be positive."],returns:flip?"The largest achievable run length.":"The smallest qualifying length, or zero if none qualifies.",
  parameterLabel:flip?"Flip budget (k)":"Target sum (k)",
  presets:flip?[sample("Two flips",[1,0,0,1,1,0,1],2),sample("No flips",[1,0,1],0),sample("All zeros",[0,0],1)]:[sample("Tighten",[2,3,1,2,4,3],7),sample("Exact",[1],1),sample("Impossible",[1,2],9)],
  alternatives:["Leave the left boundary fixed forever.","Ignore the value leaving the window."],
  bug:fault("Mishandle equality","shrink",condition,flip?"score >= k + 2":"score > k",flip?"Waiting for two extra zeros allows a window that exceeds the budget by one.":"A sum equal to the target qualifies too.")
 },solution("Variable window",flip?"Shrink only when zero count exceeds the budget. Keep the widest valid range.":"Grow until the sum qualifies, then shrink from the left as long as it still qualifies.",
 "O(n)","Each index enters at most once and is removed at most once, even with the inner loop.","O(1)",fixed,
 [fn("flexible","int",args),length,assign("init","best",initial),assign("left","l","0"),assign("score","score","0",flip?"int":"long"),times("grow","r","0","n"),stmt("add","score += "+add),loop("shrink",condition),...(!flip?[update]:[]),stmt("drop","score -= "+remove),stmt("move","l += 1"),close("endShrink"),...(flip?[update]:[]),close("endGrow"),output,close()],
 (a,k,bug,step,done)=>{
  let l=0,score=0,best=flip?0:a.length+1;
  step("score","Start an empty window",intro,{l,score,k,best});
  for(let r=0;r<a.length;r++){
   const state=()=>({l,r,k,score,best});
   const save=()=>{best=flip?Math.max(best,r-l+1):Math.min(best,r-l+1);step("update","Compare length "+(r-l+1),flip?"The number of zeros fits the budget.":"This sum qualifies. Check for a shorter block next.",state(),{range:interval(l,r),at:{l,r}});};
   score+=flip?1-a[r]:a[r];step("add","Include index "+r,intro,state(),{at:{l,r},range:interval(l,r),mark:[r],kind:"incoming",question:[flip?"How many zeros are inside now?":"What is the sum after adding the right edge?",score]});
   while(flip?(bug?score>=k+2:score>k):(bug?score>k:score>=k)){
    if(!flip)save();
    score-=flip?1-a[l]:a[l];step("drop","Remove index "+l,flip?"Free a flip by moving past a zero.":"Remove the first value to try a shorter range.",state(),{at:{l,r},range:interval(l+1,r),mark:[l],kind:"outgoing"});l++;
   }
   if(flip)save();
  }
  done(best>a.length?0:best,finish,{best,k});
 }),
 method("Brute force","Try all starting points","Extend a fresh block from each position and check its score.","O(n²)","The nested scans inspect n(n + 1)/2 contiguous blocks.","O(1)",fixed,
 [fn("tryBlocks","int",args),length,assign("init","best",initial),times("outer","l","0","n"),assign("reset","score","0",flip?"int":"long"),times("inner","r","l","n"),stmt("add","score += "+add),branch("test",flip?"score <= k":"score >= k"),update,close("endTest"),close("endInner"),close("endOuter"),output,close()],
 (a,k,step,done)=>{
  let best=flip?0:a.length+1;step("init","Try every block",intro,{k,best});
  for(let l=0;l<a.length;l++){let score=0;for(let r=l;r<a.length;r++){
   score+=flip?1-a[r]:a[r];const valid=flip?score<=k:score>=k;
   if(valid)best=flip?Math.max(best,r-l+1):Math.min(best,r-l+1);
   step(valid?"update":"test","Check positions "+l+" to "+r,valid?"Compare this length with the best so far.":"This range fails the condition.",{l,r,score,k,best},{range:interval(l,r),question:either("Does this range qualify?",valid)});
  }}done(best>a.length?0:best,finish,{best,k});
 }));
}
export const rangesCourse=[prefix(false),ranges,prefix(true),flexible(false),flexible(true)];
