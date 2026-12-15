import { exercises } from "../algorithms/exercises/index.ts";
import { displayInput,displayResult } from "../algorithms/topics.ts";
import { foundationLessons,formatLessonInput } from "../algorithms/foundations.ts";
import type { AlgorithmId } from "../algorithms/types.ts";
import { getAlgorithm } from "../algorithms/index.ts";
import { generatePredictions } from "./predictions.ts";
import { languageInfo,sourceCode,type Language } from "../algorithms/languages.ts";
import { variantsFor,variantCode } from "./variants.ts";
import { gradeQuestion,questionEvent,type Question,type ConceptId,type Dimension } from "./models.ts";
const q=(id:string,prompt:string,options:string[],answer:number,explanation:string,concepts:ConceptId[],dimension:Dimension):Question=>({id,prompt,kind:"choice",options:options.map((label,i)=>({value:String(i),label})),answer:String(answer),explanation,concepts,dimension});
const banks:Partial<Record<AlgorithmId,readonly Question[]>>={
  "binary-search":[
    q("bs-select","Find a target in a sorted random-access array while minimizing asymptotic comparisons. Which strategy fits?",["Linear Search","Binary Search","Bubble Sort"],1,"Sorted order allows elimination of roughly half the candidates per iteration.",["algorithm-selection"],"selection"),
    q("bs-select2","The input is unsorted and must remain unchanged; find one target. Which strategy is safe?",["Binary Search","Linear Search","Fixed-size Sliding Window"],1,"Without a sorted order, a midpoint cannot justify eliminating candidates.",["algorithm-selection","search-invariants"],"selection"),
    q("bs-complexity","Why is Binary Search O(log n)?",["It compares all pairs.","Each nonmatching step roughly halves the remaining range.","It always performs exactly one comparison."],1,"Halving n repeatedly reaches one element after about log₂ n steps.",["complexity","search-invariants"],"complexity"),
    q("bs-complexity2","What is the auxiliary space of iterative Binary Search?",["O(n)","O(log n)","O(1)"],2,"Only a constant number of indices are stored; this excludes the input and educational trace history.",["complexity"],"complexity"),
    q("bs-edge","If the array is empty, what should the inclusive-bound search return?",["Index 0","−1","The target value"],1,"high = −1 and low = 0, so the loop never executes.",["edge-cases","loop-boundaries"],"edge-cases"),
    q("bs-edge2","If the target occurs several times, what can the canonical implementation guarantee?",["The first match","The last match","Any matching index"],2,"The method returns immediately on equality; finding the first or last occurrence needs additional logic.",["edge-cases"],"edge-cases")
  ],
  "bubble-sort":[
    q("bu-select","A beginner must illustrate adjacent in-place swaps on five values. Which method directly meets that objective?",["Bubble Sort","Binary Search","Linear Search"],0,"Bubble Sort explicitly compares adjacent pairs; it is useful for a tiny educational task.",["algorithm-selection","sorting-logic"],"selection"),
    q("bu-select2","A large data set requires O(n log n) worst-case sorting time. Which strategy is preferable?",["Bubble Sort","Merge Sort","Linear Search"],1,"Merge Sort has O(n log n) worst-case time; Bubble Sort may require quadratic work.",["algorithm-selection","complexity"],"selection"),
    q("bu-complexity","Why can reverse-sorted Bubble Sort require O(n²) work?",["It examines a logarithmic number of pairs.","It compares adjacent pairs through successively shorter passes.","It uses a hash table."],1,"The sum (n−1)+(n−2)+…+1 is quadratic.",["complexity","sorting-logic"],"complexity"),
    q("bu-complexity2","What is the best-case time of the early-exit version on an already sorted array?",["O(n)","O(n²)","O(1)"],0,"One complete pass establishes that no swaps are needed.",["complexity"],"complexity"),
    q("bu-edge","What happens when adjacent values are equal with the strict > comparison?",["They swap","They remain in their original order","An exception is thrown"],1,"Strict greater-than does not swap equal keys, preserving stability.",["edge-cases","comparison-conditions"],"edge-cases"),
    q("bu-edge2","How many swaps are needed for a one-element array?",["One","Two","Zero"],2,"It is already sorted; no pass or swap is necessary.",["edge-cases","loop-boundaries"],"edge-cases")
  ],
  "sliding-window":[
    q("sw-select","Find the maximum sum of exactly k consecutive entries repeatedly. Which approach avoids recomputing each sum?",["Fixed-size Sliding Window","Bubble Sort","Binary Search"],0,"Adjacent windows overlap in k−1 entries. Reuse their sum.",["algorithm-selection","window-updates"],"selection"),
    q("sw-select2","For k = array length, what approach suffices?",["Sort the array","Compute the total in one pass","Binary Search for max"],1,"There is exactly one contiguous window of length n.",["algorithm-selection","edge-cases"],"selection"),
    q("sw-complexity","Why does fixed-size Sliding Window take O(n) time?",["It recomputes every k-element sum.","It initializes k elements and updates each remaining window in constant time.","It sorts the array first."],1,"Initialization takes O(k), shifts take O(n−k), totaling O(n).",["complexity","window-updates"],"complexity"),
    q("sw-complexity2","What is auxiliary space if only a running sum, best sum and indices are stored?",["O(1)","O(k)","O(n)"],0,"The canonical algorithm keeps a constant number of scalar values.",["complexity"],"complexity"),
    q("sw-edge","All valid window sums are negative. Which maximum initialization is correct?",["Zero","The first complete window sum","The smallest array entry"],1,"The answer must be the sum of some actual window, even if negative.",["edge-cases","window-updates"],"edge-cases"),
    q("sw-edge2","For k = 1, what does the maximum window sum represent?",["The largest element","The sum of all values","The smallest element"],0,"Every one-element window is just one array entry.",["edge-cases","window-updates"],"edge-cases")
  ]
};
for(const l of foundationLessons){
 const c=l.concept as ConceptId;
 const selection=l.teaching.selection,edge=l.teaching.edge;
 banks[l.id]=[
 q(l.id+"-select",selection[0],[...selection.slice(1)],0,selection[1]+" fits this task. "+l.intuition,[c,"algorithm-selection"],"selection"),
 q(l.id+"-time","What is the time complexity of the demonstrated reference algorithm?",[l.time,"O(n²)","O(log n)"],0,l.complexityNote,[c,"complexity"],"complexity"),
 q(l.id+"-space","What is the auxiliary space complexity of the demonstrated reference algorithm?",[l.space,l.space==="O(1)"?"O(n)":"O(1)","O(n²)"],0,l.complexityNote,[c,"complexity"],"complexity"),
 q(l.id+"-edge",edge[0],[...edge.slice(1)],0,edge[1]+". "+l.intuition,[c,"edge-cases"],"edge-cases")
 ];
}
for(const {spec:l,definition} of exercises){
 const p=l.presets.at(-1)!;
 const result=definition.run(p.array,p.parameter).steps.at(-1)!.result!;
 const correct=displayResult(l.id,result.value);
 const distractors=typeof result.value==="number"?[String(result.value-1),String(result.value+1)]:
  Array.isArray(result.value)?["[]","[0]","[1]"]:(correct==="true"||correct==="false")?["true","false","No result"]:["0","-1","No result"];
 const costs=(answer:string)=>[answer,...["O(n)","O(1)","O(n²)","O(log n)"].filter(x=>!answer.includes(x)).slice(0,2)];
 banks[l.id]=[
  q(l.id+"-select","Which strategy fits this problem? "+l.description,[l.technique,...l.alternatives],0,l.intuition,[l.concept,"algorithm-selection"],"selection"),
  q(l.id+"-time","What is the time complexity of this solution?",costs(l.time),0,l.complexityNote,[l.concept,"complexity"],"complexity"),
  q(l.id+"-space","How much auxiliary space does this solution need?",costs(l.space),0,l.complexityNote,[l.concept,"complexity"],"complexity"),
  q(l.id+"-edge","What is the output for "+displayInput(l.id,p.array)+(p.parameter!==undefined?" with "+l.parameterLabel+" = "+p.parameter:"")+"?",[correct,...distractors.filter(x=>x!==correct).slice(0,2)],0,result.detail,[l.concept,"edge-cases"],"edge-cases")
 ];
}
function permute<T>(items:readonly T[],seed:number):T[]{
  const out=[...items];let state=(seed>>>0)+1;
  for(let i=out.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
export const dimensions:readonly Dimension[]=["execution","debugging","selection","complexity","edge-cases"];
export function generateAssessment(id:AlgorithmId,seed:number,language:Language="java"):Question[]{
  const a=getAlgorithm(id)!;const candidates=a.presets.map(p=>a.run(p.array,p.parameter)).filter(t=>generatePredictions(t).length>0);
  const t=candidates[Math.abs(seed)%candidates.length];
  const predictions=generatePredictions(t);const pred=predictions[Math.abs(Math.floor(seed/candidates.length))%predictions.length];
  const current=t.steps[pred.at];const context=`Input: ${formatLessonInput(id,current.array)}${t.input.parameter!==undefined?" · "+a.parameterLabel+": "+t.input.parameter:""}\nCurrent state: ${Object.entries(current.variables).filter(([,v])=>v!==null).map(([k,v])=>k+"="+v).join(", ")}\n${current.structure?current.structure.label+": "+current.structure.items.map(item=>item.label+"="+item.value+(item.next?" → "+item.next:"")).join(", ")+"\n":""}Current ${languageInfo(language).label} line: ${sourceCode(id,language).find(l=>l.id===current.lineId)?.text.trim()??current.lineId}`;
  const variations=variantsFor(id);const variant=variations[Math.abs(seed)%variations.length];
  const bug:Question={...variant.diagnosis,context:"Modified "+languageInfo(language).label+" line: "+(variantCode(id,variant.id,language).find(l=>l.id===variant.lineId)?.text.trim()??variant.replacement.trim())};
  const bank=banks[id]!;
  const questions:Question[]=[{...pred,context},bug,...(["selection","complexity","edge-cases"] as Dimension[]).map((dim,i)=>{
    const choices=bank.filter(q=>q.dimension===dim);return choices[Math.abs(seed+i)%choices.length];
  })];
  return permute(questions,seed+91).map((q,i)=>({...q,options:q.options?permute(q.options,seed+i+17):undefined}));
}
export function scoreAssessment(questions:readonly Question[],answers:Readonly<Record<string,string>>){
  const rows=questions.map(q=>({question:q,response:answers[q.id]??"",...gradeQuestion(q,answers[q.id]??"")}));
  const correct=rows.filter(r=>r.correct).length;
  return {rows,correct,total:rows.length,percent:rows.length?Math.round(correct/rows.length*100):0,dimensions:dimensions.map(d=>({dimension:d,total:rows.filter(r=>r.question.dimension===d).length,correct:rows.filter(r=>r.question.dimension===d&&r.correct).length}))};
}
export function assessmentEvents(id:AlgorithmId,session:string,questions:readonly Question[],answers:Readonly<Record<string,string>>){
  return questions.map(q=>questionEvent(q,answers[q.id]??"",session,"mastery",id));
}
