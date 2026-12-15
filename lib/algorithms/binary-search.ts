import { assertArray, assertInteger, codeLines, traceBuilder } from "./trace.ts";
import type { AlgorithmDefinition, Highlight, Pointer, Result } from "./types.ts";
export const binaryCode = codeLines([
  ["signature","static int binarySearch(int[] a, int target) {"],
  ["low","    int low = 0;"],
  ["high","    int high = a.length - 1;"],
  ["loop","    while (low <= high) {"],
  ["mid","        int mid = low + (high - low) / 2;"],
  ["equal","        if (a[mid] == target)"],
  ["found","            return mid;"],
  ["compare","        if (a[mid] < target)"],
  ["right","            low = mid + 1;"],
  ["else","        else"],
  ["left","            high = mid - 1;"],
  ["endloop","    }"],
  ["missing","    return -1;"],
  ["end","}"]
]);
export function binarySearch(input: readonly number[], targetInput?: number, mutation: "reference"|"low-mid"|"strict-loop"="reference") {
  assertArray(input); assertInteger(targetInput,"target"); const target=targetInput;
  if (input.some((n,i)=>i>0 && n<input[i-1])) throw new Error("Binary Search requires ascending sorted input. Sort your numbers, then run again.");
  const a = [...input], b = traceBuilder("binary-search",a,target);
  let low: number | null = null, high: number | null = null, mid: number | null = null, comparisons=0;
  const invariant = "Expected invariant: if the target exists, at least one occurrence remains between low and high (inclusive), and each nonmatching iteration must shrink the range.";
  const seen=new Set<string>();
  function step(lineId:string,action:string,reasoning:string,highlights:Highlight[]=[],result?: Result) {
    const pointers: Pointer[] = [];
    if(low!==null) pointers.push({name:"low",index:low,tone:"teal"});
    if(high!==null) pointers.push({name:"high",index:high,tone:"blue"});
    if(mid!==null) pointers.push({name:"mid",index:mid,tone:"amber"});
    b.add({lineId,array:a,pointers,variables:{target,low,high,mid,comparisons},ranges:low!==null&&low<=(high??a.length-1)?[{start:low,end:high??a.length-1,kind:"search"}]:[],highlights,action,reasoning,invariant,terminal:!!result,result});
  }
  low=0; step("low","Initialize the left boundary","Start at index 0, the first possible location.");
  high=a.length-1; step("high","Initialize the right boundary","The final valid index is length − 1. Together the boundaries cover the entire array.");
  while (true) {
    mid=null;
    if (mutation==="strict-loop"&&low===high) {step("loop","Strict guard stops at equality","One candidate remains, but low < high is false. The last candidate is never compared.");break;}
    if(low>high) { step("loop","Search space is empty","low exceeds high, so there are no remaining candidates."); break; }
    const state=low+":"+high;
    if(seen.has(state)||seen.size>=128){step("loop","Execution stopped: repeated search bounds","The same low and high recur without progress. Continuing would repeat this deterministic loop.",[],{kind:"limit",label:"Nontermination detected",value:"No return",detail:"Repeated search state; bounded engine stopped."});return b.finish();}
    seen.add(state);
    step("loop","Check the search range",`Indices ${low} through ${high} are still possible because low ≤ high.`);
    mid=low+Math.floor((high-low)/2);
    step("mid",`Choose the midpoint: index ${mid}`, "The midpoint divides the remaining sorted range into two halves.",[{indices:[mid],kind:"compare"}]);
    comparisons++;
    step("equal",`Is ${a[mid]} equal to ${target}?`,a[mid]===target?"The middle element matches the target.":"The middle element is not the target.",[{indices:[mid],kind:"compare"}]);
    if(a[mid]===target) {
      step("found","Target found",`Return index ${mid}. A matching element has been located.`,[{indices:[mid],kind:"found"}],{kind:"found",label:"Target found",value:mid,detail:`a[${mid}] = ${target}`}); return b.finish();
    }
    comparisons++;
    step("compare",`Is ${a[mid]} less than ${target}?`,a[mid]<target?"Everything at or left of mid is too small.":"Everything at or right of mid is too large.",[{indices:[mid],kind:"compare"}]);
    if(a[mid]<target) { const old=mid; low=mutation==="low-mid"?mid:mid+1; step("right",`Move low to ${low}`,mutation==="low-mid"?"The mutation keeps the already-tested middle index. If mid equals low, the range does not shrink.":`Discard indices through ${old}; sorted order proves none can contain the target.`); }
    else { const old=mid; high=mid-1; step("left",`Move high to ${high}`,`Discard indices from ${old} onward; those values are too large.`); }
  }
  step("missing",mutation==="reference"?"Target not found":"Return −1",low>high?"All possible positions have been eliminated. Return −1.":"The mutated loop stopped before checking the final candidate.",[],{kind:"not-found",label:mutation==="reference"?"Target not found":"Returned −1",value:-1,detail:low>high?"The search range is empty.":"Guard stopped with a remaining candidate."}); return b.finish();
}
export const binaryDefinition: AlgorithmDefinition = {
  id:"binary-search",name:"Binary Search",category:"Searching",difficulty:"Beginner",description:"Find a target in a sorted array by repeatedly halving the search space.",intuition:"Every comparison eliminates roughly half the remaining candidates.",prerequisites:["Zero-based positions","Sorted order","Loops"],time:"O(log n)",space:"O(1)",complexityNote:"Each iteration halves the candidate range; only a few index variables are stored.",parameterLabel:"Target",code:binaryCode,run:binarySearch,presets:[
    {label:"Target found",array:[2,5,8,12,16,23,38],parameter:23},{label:"Not found",array:[1,3,7,9,15],parameter:8},{label:"Single element",array:[7],parameter:7},{label:"Duplicates",array:[1,2,2,2,5],parameter:2},{label:"Empty array",array:[],parameter:4}
  ]
};
