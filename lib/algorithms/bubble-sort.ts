import { assertArray, codeLines, traceBuilder } from "./trace.ts";
import type { AlgorithmDefinition, Highlight, Pointer, Result } from "./types.ts";
export const bubbleCode=codeLines([
  ["signature","static void bubbleSort(int[] a) {"],
  ["outer","    for (int end = a.length - 1; end > 0; end--) {"],
  ["flag","        boolean swapped = false;"],
  ["inner","        for (int i = 0; i < end; i++) {"],
  ["compare","            if (a[i] > a[i + 1]) {"],
  ["temp","                int temp = a[i];"],
  ["assign","                a[i] = a[i + 1];"],
  ["swap","                a[i + 1] = temp;"],
  ["changed","                swapped = true;"],
  ["endif","            }"],
  ["endinner","        }"],
  ["check","        if (!swapped) break;"],
  ["endouter","    }"],
  ["done","}"]
]);
export function bubbleSort(input:readonly number[], _parameter?:number, mutation:"reference"|"short-inner"|"overrun"="reference") {
  assertArray(input); const a=[...input], b=traceBuilder("bubble-sort",a);
  let end=a.length-1, i:number|null=null, temp:number|null=null, swapped=false, pass=0, comparisons=0, swaps=0, sortedStart=a.length;
  const invariant="Expected invariant: after each complete pass, the largest remaining value is fixed at its final position.";
  function step(lineId:string,action:string,reasoning:string,highlights:Highlight[]=[],done=false,failure?:Result) {
    const pointers:Pointer[]=[];
    if(i!==null && i<a.length) pointers.push({name:"i",index:i,tone:"amber"},{name:"i + 1",index:i+1,tone:"blue"});
    if(end>=0 && !done) pointers.push({name:"end",index:end,tone:"teal"});
    b.add({lineId,array:a,pointers,variables:{pass,end:done?null:end,i,temp,swapped,comparisons,swaps},ranges:mutation==="reference"&&sortedStart<a.length?[{start:sortedStart,end:a.length-1,kind:"sorted"}]:[],highlights,action,reasoning,invariant,terminal:done,result:failure??(done?{kind:"sorted",label:mutation==="reference"?"Array sorted":"Returned array",value:[...a],detail:`${comparisons} comparisons · ${swaps} swaps`}:undefined)});
  }
  if(end<=0) step("outer","No passes needed","An empty array or a single element is already sorted.");
  while(end>0) {
    pass++; i=null;temp=null;
    step("outer",`Begin pass ${pass}`,`Compare adjacent elements through index ${end}. The suffix is already in its final order.`);
    swapped=false; step("flag","Reset the swap flag","If this pass makes no swaps, the array is already sorted.");
    for(i=0;mutation==="overrun"?i<=end:mutation==="short-inner"?i<end-1:i<end;i++) {
      if(i+1>=a.length){step("compare","Array bounds exception",`Index ${i+1} is outside an array of length ${a.length}. The inner-loop guard permits i = end.`,[],true,{kind:"error",label:"Bounds exception (modeled)",value:"No return",detail:`Attempted a[${i+1}]`});return b.finish();}
      temp=null; const pair=[i,i+1];
      step("inner",`Inspect indices ${i} and ${i+1}`,"Compare neighboring elements to move larger elements toward the end.",[{indices:pair,kind:"compare"}]);
      comparisons++;
      const shouldSwap=a[i]>a[i+1];
      step("compare",`${a[i]} > ${a[i+1]}?`,shouldSwap?"These neighbors are out of ascending order.":"These neighbors are already in order; no swap is needed.",[{indices:pair,kind:"compare"}]);
      if(shouldSwap) {
        temp=a[i]; step("temp",`Save ${temp} in temp`,"Keep the original left value before overwriting it.",[{indices:pair,kind:"swap"}]);
        a[i]=a[i+1]; step("assign","Copy the right value to the left","The temporary variable preserves the original left value while this assignment creates a transient duplicate.",[{indices:pair,kind:"swap"}]);
        a[i+1]=temp; swaps++; step("swap","Complete the swap","The smaller value is now left of the larger one.",[{indices:pair,kind:"swap"}]);
        swapped=true;step("changed","Record that a swap occurred","Another pass may be required.");
      }
    }
    i=null;temp=null;sortedStart=end;
    if(!swapped) sortedStart=0;
    step("check",mutation==="reference"?(swapped?`Index ${end} is sorted`:"No swaps: stop early"):"Pass completed",mutation==="reference"?(swapped?"The largest value from this pass has reached its final index.":"Every adjacent pair was in order, so the whole remaining array is sorted."):"The changed boundary may have skipped a required neighboring pair; the fixed-suffix assumption is unsafe.");
    if(!swapped) break;
    end--;
  }
  sortedStart=0;i=null;temp=null; step("done",mutation==="reference"?"Sorting complete":"Mutated method returns",mutation==="reference"?"Every element is now in nondecreasing order.":"Inspect the returned array against the reference to determine whether sorting succeeded.",[],true); return b.finish();
}
export const bubbleDefinition:AlgorithmDefinition={
  id:"bubble-sort",name:"Bubble Sort",category:"Sorting",difficulty:"Beginner",description:"Sort an array through adjacent comparisons, swaps, and progressively fixed suffixes.",intuition:"Large elements bubble to the end with every pass.",prerequisites:["Zero-based positions","Loops","Comparisons"],time:"O(n²)",space:"O(1)",complexityNote:"Worst case: nested passes perform quadratic comparisons. The early-stop flag yields O(n) best case; swaps use one temporary value.",code:bubbleCode,run:bubbleSort,presets:[{label:"Mixed values",array:[7,3,9,2,6,1]},{label:"Already sorted",array:[1,2,3,4,5]},{label:"Reverse sorted",array:[5,4,3,2,1]},{label:"Duplicates",array:[4,2,4,1,2]},{label:"Empty array",array:[]}]
};
