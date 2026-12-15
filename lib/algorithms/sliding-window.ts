import { assertArray, assertInteger, codeLines, traceBuilder } from "./trace.ts";
import type { AlgorithmDefinition, Highlight, Pointer } from "./types.ts";
export const windowCode=codeLines([
  ["signature","static long maxWindowSum(int[] a, int k) {"],
  ["sum","    long sum = 0;"],
  ["initial","    for (int i = 0; i < k; i++) {"],
  ["add","        sum += a[i];"],
  ["endinitial","    }"],
  ["max","    long max = sum;"],
  ["slide","    for (int next = k; next < a.length; next++) {"],
  ["update","        sum += (long) a[next] - a[next - k];"],
  ["compare","        if (sum > max)"],
  ["newmax","            max = sum;"],
  ["endslide","    }"],
  ["done","    return max;"],
  ["end","}"]
]);
export function slidingWindow(input:readonly number[],size?:number, mutation:"reference"|"no-subtract"|"zero-max"="reference") {
  assertArray(input);assertInteger(size,"window size k");const k=size;
  if(k<1||k>input.length)throw new Error("Window size k must be between 1 and the array length. Sliding Window needs a nonempty array.");
  const a=[...input], b=traceBuilder("sliding-window",a,k);
  let sum=0,max:number|null=null,left=0,right=-1,i:number|null=null,bestStart:number|null=null,next:number|null=null;
  function step(lineId:string,action:string,reasoning:string,highlights:Highlight[]=[],done=false) {
    const pointers:Pointer[]=[];
    if(right>=0)pointers.push({name:"left",index:left,tone:"teal"},{name:"right",index:right,tone:"blue"});
    const invariant=max===null?"During initialization, sum contains exactly the elements added so far.":`Expected invariant: sum equals the elements of the current completed window of size ${k} (during a shift, the previous window remains until the update).`;
    b.add({lineId,array:a,pointers,variables:{k,left,right,i,next,sum,max,bestStart},ranges:right>=left?[{start:left,end:right,kind:"window"}]:[],highlights,action,reasoning,invariant,terminal:done,result:done?{kind:"maximum",label:"Maximum window sum",value:max!,detail:bestStart===null?"No actual window established that baseline.":`Recorded best window: indices ${bestStart}–${bestStart+k-1}`}:undefined});
  }
  step("sum","Initialize the running sum","Start at zero before adding any elements.");
  for(i=0;i<k;i++) {
    step("initial",`Prepare to add index ${i}`,"Build the first window one element at a time.",[{indices:[i],kind:"incoming"}]);
    sum+=a[i];right=i;
    step("add",`Add ${a[i]}: running sum = ${sum}`,"The running sum contains all elements added to the initial window.",[{indices:[i],kind:"incoming"}]);
  }
  i=null;max=mutation==="zero-max"?0:sum;bestStart=mutation==="zero-max"?null:0;step("max",`Initial maximum = ${max}`,mutation==="zero-max"?"The mutation uses zero, even when every actual window has a negative sum.":"Use the first complete window as the baseline, even if its sum is negative.");
  for(next=k;next<a.length;next++) {
    const outgoing=next-k; const incoming=next;
    step("slide",`Prepare to slide toward index ${next}`,"Keep the current window until the outgoing and incoming values are applied.",[{indices:[outgoing],kind:"outgoing"},{indices:[incoming],kind:"incoming"}]);
    sum+=a[incoming]-(mutation==="no-subtract"?0:a[outgoing]);left=outgoing+1;right=incoming;
    step("update",mutation==="no-subtract"?`Add ${a[incoming]} without subtracting outgoing value`:`Subtract ${a[outgoing]}, add ${a[incoming]}`,mutation==="no-subtract"?`The left boundary moved, but its outgoing value remains in the accumulated sum. Recorded sum = ${sum}.`:`Reuse the previous sum instead of recalculating all ${k} elements. New sum = ${sum}.`,[{indices:[outgoing],kind:"outgoing"},{indices:[incoming],kind:"incoming"}]);
    const better=sum>max;
    step("compare",`Is ${sum} greater than ${max}?`,better?"This window beats the best sum seen so far.":"Keep the earlier maximum.");
    if(better){max=sum;bestStart=left;step("newmax",`Update maximum to ${max}`,"Remember the best complete window found so far.");}
  }
  next=null;step("done","All windows checked",mutation==="reference"?`Return ${max}, the largest sum of any contiguous window of size ${k}.`:`Return recorded maximum ${max}; compare against the reference before trusting it.`,[],true);return b.finish();
}
export const windowDefinition:AlgorithmDefinition={
  id:"sliding-window",name:"Sliding Window",category:"Array patterns",difficulty:"Intermediate",description:"Find the maximum sum of a contiguous subarray of a fixed size k.",intuition:"Reuse the previous window's sum by removing one element and adding one.",prerequisites:["Arrays","Loops","Running sums"],time:"O(n)",space:"O(1)",complexityNote:"Initialize k values and slide across n − k positions. Each slide is constant work; only a running sum and maximum are stored.",parameterLabel:"Window size (k)",code:windowCode,run:slidingWindow,presets:[{label:"Mixed values",array:[2,1,5,1,3,2],parameter:3},{label:"All negative",array:[-8,-2,-5,-1],parameter:2},{label:"Window size 1",array:[4,9,2,-1],parameter:1},{label:"Entire array",array:[3,-2,5],parameter:3}]
};
