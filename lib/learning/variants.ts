import { foundationLessons,foundationLesson,foundationCode,runFoundation } from "../algorithms/foundations.ts";
import { getExercise,exercises,exerciseSource } from "../algorithms/exercises/index.ts";
import { scalarProblems,sortedProblems,textProblems,windowProblems,matrixProblems } from "../algorithms/topics.ts";
import type { FoundationId,ExerciseId } from "../algorithms/types.ts";
import type { AlgorithmId, Trace, TraceStep, CodeLine } from "../algorithms/types.ts";
import { getAlgorithm } from "../algorithms/index.ts";
import { binarySearch } from "../algorithms/binary-search.ts";
import { bubbleSort } from "../algorithms/bubble-sort.ts";
import { slidingWindow } from "../algorithms/sliding-window.ts";
import { sourceCode,translatedMutation,type Language } from "../algorithms/languages.ts";
import type { ConceptId,Question } from "./models.ts";
export type VariantId="reference"|"low-mid"|"strict-loop"|"short-inner"|"overrun"|"no-subtract"|"zero-max"|`foundation-${FoundationId}`|`exercise-${ExerciseId}`;
export interface Variant {
  id:Exclude<VariantId,"reference">;algorithm:AlgorithmId;label:string;lineId:string;replacement:string;
  explanation:string;concepts:readonly ConceptId[];diagnosis:Question;
}
function diagnosis(id:string,prompt:string,options:string[],explanation:string,concepts:ConceptId[]):Question {
  return {id:"debug-"+id,prompt,kind:"choice",options:options.map((label,i)=>({value:String(i),label})),answer:"0",explanation,concepts,dimension:"debugging"};
}
const foundationVariants:Variant[]=foundationLessons.map(l=>({id:`foundation-${l.id}`,algorithm:l.id,label:l.mutation.label,lineId:l.mutation.lineId,replacement:l.mutation.lines[0],explanation:l.mutation.why,concepts:[l.concept as ConceptId],diagnosis:diagnosis("foundation-"+l.id,l.mutation.question,[...l.mutation.options],l.mutation.why,[l.concept as ConceptId])}));
const exerciseVariants:Variant[]=exercises.map(({spec:l})=>({
 id:`exercise-${l.id}`,algorithm:l.id,label:l.bug.label,lineId:l.bug.line,
 replacement:exerciseSource(l,"java",true).find(line=>line.id===l.bug.line)!.text,
 explanation:l.bug.explanation,concepts:[l.concept],
 diagnosis:diagnosis("exercise-"+l.id,"Which approach repairs this solution?",[l.technique,...l.alternatives],l.bug.explanation,[l.concept])
}));
export const variants:readonly Variant[]=[...foundationVariants,...exerciseVariants,
  {id:"low-mid",algorithm:"binary-search",label:"Keep midpoint (low = mid)",lineId:"right",replacement:"            low = mid;",explanation:"When mid equals low and the target is larger, low does not move. The candidate interval repeats; a nonmatching comparison must strictly shrink it.",concepts:["pointer-updates","loop-boundaries","search-invariants"],diagnosis:diagnosis("low-mid","Which invariant is violated by this mutation?",["Every unsuccessful iteration must shrink the remaining range.","Every array entry must be unique.","The target must equal the midpoint initially."],"The midpoint was tested already, so keeping low at mid can repeat the exact state.",["pointer-updates","loop-boundaries"])},
  {id:"strict-loop",algorithm:"binary-search",label:"Exclude equality (low < high)",lineId:"loop",replacement:"    while (low < high) {",explanation:"An inclusive interval still has one candidate when low equals high. The strict guard skips that last element.",concepts:["loop-boundaries","edge-cases"],diagnosis:diagnosis("strict-loop","Why can this guard miss a present target?",["low = high still describes one candidate.","The target must be negative.","The midpoint always rounds upward."],"Inclusive bounds require testing low = high.",["loop-boundaries","edge-cases"])},
  {id:"short-inner",algorithm:"bubble-sort",label:"Skip last pair (i < end − 1)",lineId:"inner",replacement:"        for (int i = 0; i < end - 1; i++) {",explanation:"The final adjacent pair of each pass is never compared, so the largest remaining value may not reach the fixed suffix.",concepts:["loop-boundaries","sorting-logic"],diagnosis:diagnosis("short-inner","Which comparison must a complete pass include?",["The pair at end − 1 and end.","Only the first pair.","The entire array in one comparison."],"The final pair is required to move the maximum to the end.",["loop-boundaries","sorting-logic"])},
  {id:"overrun",algorithm:"bubble-sort",label:"Overrun boundary (i ≤ end)",lineId:"inner",replacement:"        for (int i = 0; i <= end; i++) {",explanation:"On the first pass end = length − 1. Allowing i = end attempts to read a[i+1] outside the array.",concepts:["loop-boundaries","edge-cases"],diagnosis:diagnosis("overrun","When does the invalid read occur?",["When i = length − 1, so i + 1 = length.","Only when i = 0.","Only when values repeat."],"The largest valid index is length − 1.",["loop-boundaries","edge-cases"])},
  {id:"no-subtract",algorithm:"sliding-window",label:"Forget the outgoing value",lineId:"update",replacement:"        sum += (long) a[next];",explanation:"The outgoing entry still contributes after it leaves. The stored sum no longer equals the sum of the k elements inside the window.",concepts:["window-updates"],diagnosis:diagnosis("no-subtract","What is needed when a fixed-size window moves?",["Subtract the old left value and add the new right value.","Only add the incoming value.","Reset the maximum to zero each time."],"Both changes are required to maintain the running sum.",["window-updates"])},
  {id:"zero-max",algorithm:"sliding-window",label:"Initialize maximum to zero",lineId:"max",replacement:"    long max = 0;",explanation:"If all real windows have negative sums, zero is not a valid candidate. Initialize the maximum from the first complete window.",concepts:["edge-cases","window-updates"],diagnosis:diagnosis("zero-max","Which input exposes the zero baseline?",["An array whose every valid window has negative sum.","Any sorted positive array.","An array with a zero-sum maximum."],"Zero may be greater than every valid negative window.",["edge-cases","window-updates"])}
];
export function variantsFor(id:AlgorithmId){return variants.filter(v=>v.algorithm===id);}
export function getVariant(id:VariantId){return variants.find(v=>v.id===id);}
export function variantCode(id:AlgorithmId,variant:VariantId,language:Language="java"):readonly CodeLine[]{
  const v=getVariant(variant);
  const e=getExercise(id);
  if(e)return exerciseSource(e.spec,language,v?.algorithm===id);
  const lesson=foundationLesson(id);if(lesson&&v?.algorithm===id)return foundationCode(lesson.id,language,true);return sourceCode(id,language).map(l=>v?.lineId===l.id&&v.algorithm===id?{...l,text:translatedMutation(v.id,v.replacement,language)}:l);
}
export type Input={array:readonly number[];parameter?:number};
export type Execution={status:"ok";trace:Trace}|{status:"invalid";message:string};
export function execute(id:AlgorithmId,input:Input,variant:VariantId="reference"):Execution {
  try{
    if(variant!=="reference"&&getVariant(variant)?.algorithm!==id)throw new Error("Select a mutation for this algorithm.");
    const t = variant==="reference"?getAlgorithm(id)!.run(input.array,input.parameter): getExercise(id)?getExercise(id)!.run(input.array,input.parameter,true): foundationLesson(id)?runFoundation(id as FoundationId,input.array,input.parameter,true):id==="binary-search"?binarySearch(input.array,input.parameter,variant as "low-mid"|"strict-loop"):id==="bubble-sort"?bubbleSort(input.array,undefined,variant as "short-inner"|"overrun"):slidingWindow(input.array,input.parameter,variant as "no-subtract"|"zero-max");
    return {status:"ok",trace:t};
  }catch(error){return {status:"invalid",message:error instanceof Error?error.message:"Invalid input"};}
}
export function terminal(trace:Trace){return trace.steps.at(-1)!;}
export function outcome(trace:Trace){return terminal(trace).result!;}
export function outputMatches(reference:Trace,modified:Trace):boolean {
  const a=outcome(reference),b=outcome(modified);
  if(b.kind==="error"||b.kind==="limit")return false;
  if(reference.algorithm==="binary-search"){
    // Different matching indices are equivalent when duplicate target values exist.
    if(a.kind==="found")return b.kind==="found"&&typeof b.value==="number"&&modified.input.array[b.value]===modified.input.parameter;
    return a.kind===b.kind&&a.value===b.value;
  }
  return JSON.stringify(a.value)===JSON.stringify(b.value);
}
export interface Divergence {index:number;reason:string;reference:TraceStep;modified:TraceStep}
export function firstDivergence(a:Trace,b:Trace):Divergence|null {
  const size=Math.max(a.steps.length,b.steps.length);
  for(let index=0;index<size;index++){
    const x=a.steps[Math.min(index,a.steps.length-1)],y=b.steps[Math.min(index,b.steps.length-1)];
    let reason="";
    if(JSON.stringify(x.array)!==JSON.stringify(y.array))reason="Array snapshots differ.";
    else if(x.lineId!==y.lineId)reason="The runs take different execution branches.";
    else if(x.work?.decision&&y.work?.decision&&x.work.decision.value!==y.work.decision.value)reason="The same line takes different branches because the condition changes.";
    else if(JSON.stringify(x.structure)!==JSON.stringify(y.structure))reason="Data structure snapshots differ.";
    else if(JSON.stringify(x.variables)!==JSON.stringify(y.variables))reason="The recorded variable state differs.";
    else if(x.terminal!==y.terminal||x.result?.kind!==y.result?.kind)reason="One run terminates differently.";
    else if(JSON.stringify(x.bits)!==JSON.stringify(y.bits)||JSON.stringify(x.treeVisited)!==JSON.stringify(y.treeVisited))reason="The highlighted states differ.";
    else if(JSON.stringify(x.result?.value)!==JSON.stringify(y.result?.value))reason="The returned values differ.";
    if(reason)return {index,reason,reference:x,modified:y};
  }return null;
}
function* arrays(length:number):Generator<number[]>{
  if(length===0){yield [];return;}
  for(const prefix of arrays(length-1))for(const n of [-1,0,1])yield [...prefix,n];
}
export function* candidateInputs(id:AlgorithmId,maxLength=4):Generator<Input>{
  const cap=Math.max(0,Math.min(5,Math.floor(maxLength)));
  const exercise=getExercise(id);
  if(exercise){
    if(scalarProblems.has(id)){
      if(cap)for(const n of [0,1,2,3,4,5,6,7,8,9,12,16,25]){
        if(exercise.spec.parameterLabel)for(const parameter of [0,1,2])yield {array:[n],parameter};
        else yield {array:[n]};
      }
    }else if(id==="gcd"||id==="lcm"){
      if(cap>=2)for(let x=1;x<=4;x++)for(let y=1;y<=4;y++)yield {array:[x,y]};
    }else for(let n=0;n<=cap;n++)for(const array of arrays(n)){
      if(textProblems.has(id))yield {array:array.map(x=>id==="balanced-parentheses"?(x<0?40:41):[65,97,98][x+1])};
      else if(matrixProblems.has(id)||windowProblems.has(id)){
        for(let parameter=1;parameter<=n;parameter++)yield {array,parameter};
      }else if(exercise.spec.parameterLabel){
        if(sortedProblems.has(id)&&array.some((v,i)=>i>0&&v<array[i-1]))continue;
        for(const parameter of [-1,0,1,2,3])yield {array,parameter};
      }else yield {array};
    }
    for(const p of exercise.spec.presets)if(p.array.length<=cap)yield {array:p.array,parameter:p.parameter};
    return;
  }
  for(let n=0;n<=cap;n++)for(const array of arrays(n)){
    if(id==="binary-search"||id==="two-pointers"){
      if(array.some((x,i)=>i>0&&x<array[i-1]))continue;
      for(const parameter of [-2,-1,0,1,2])yield {array,parameter};
    }else if(id==="string")yield {array:array.map(x=>98+x)};
    else if(id==="sliding-window")for(let parameter=1;parameter<=n;parameter++)yield {array,parameter};
    else yield {array};
  }
}
export interface Counterexample { input:Input;reference:Trace;modified:Trace;divergence:Divergence|null;kind:"mismatch"|"exception"|"nontermination" }
export function checkCase(id:AlgorithmId,variant:VariantId,input:Input):Counterexample|null{
  const a=execute(id,input),b=execute(id,input,variant);
  if(a.status!=="ok"||b.status!=="ok"||outputMatches(a.trace,b.trace))return null;
  const result=outcome(b.trace);
  return {input,reference:a.trace,modified:b.trace,divergence:firstDivergence(a.trace,b.trace),kind:result.kind==="error"?"exception":result.kind==="limit"?"nontermination":"mismatch"};
}
export function minimizeCase(id:AlgorithmId,variant:VariantId,failure:Counterexample){
  let current=failure;
  for(let changed=true;changed;){
    changed=false;
    const a=current.input.array;
    for(let i=0;i<a.length;i++){
      const next=a.filter((_,j)=>j!==i);
      const parameter=windowProblems.has(id)?Math.min(current.input.parameter!,next.length):current.input.parameter;
      const result=checkCase(id,variant,{array:next,parameter});
      if(result&&result.kind===current.kind){current=result;changed=true;break;}
    }
  }return current;
}
export function findCounterexample(id:AlgorithmId,variant:VariantId,maxLength=4){
  let checked=0;
  for(const input of candidateInputs(id,maxLength)){
    checked++;const found=checkCase(id,variant,input);
    if(found)return {checked,failure:minimizeCase(id,variant,found),status:"found" as const};
  }
  return {checked,failure:null,status:"inconclusive" as const};
}
export function operations(trace:Trace){
  const last=terminal(trace);
  const comparisons=last.variables.comparisons;
  const compares=trace.steps.filter(s=>s.lineId==="compare").length;
  return {
    steps:trace.steps.length,
    comparisons:typeof comparisons==="number"?comparisons:compares||null,
    swaps:typeof last.variables.swaps==="number"?last.variables.swaps:null,
    windowShifts:windowProblems.has(trace.algorithm)?trace.steps.filter(s=>s.lineId===(trace.algorithm==="sliding-window"?"update":"incoming")).length:null
  };
}
