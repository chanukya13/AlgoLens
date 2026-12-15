import type { Trace } from "../algorithms/types.ts";
import type { ConceptId,Question } from "./models.ts";
export interface Prediction extends Question { readonly at:number;readonly nextStep:number }
const choice=(value:string,label:string)=>({value,label});
export function generatePredictions(trace:Trace,limit=6):Prediction[]{
  const list:Prediction[]=[];
  for(let i=0;i<trace.steps.length-1;i++){
    const s=trace.steps[i],n=trace.steps[i+1];
    const prefix=trace.algorithm+(trace.approach?":"+trace.approach:"")+":"+trace.input.array.join(",")+":"+(trace.input.parameter??"")+":"+i;
    const add=(q:Omit<Prediction,"id"|"at"|"nextStep"|"dimension">)=>list.push({...q,id:prefix+":"+n.lineId,at:i,nextStep:i+1,dimension:"execution"});
    const numeric=(prompt:string,answer:unknown,concepts:ConceptId[],explanation:string)=>{
      if(typeof answer==="number")add({kind:"number",prompt,answer:String(answer),concepts,explanation});
    };
    if(n.prediction){numeric(n.prediction.prompt,n.prediction.answer,[n.prediction.concept as ConceptId],n.reasoning);}
    else if(trace.approach)continue;
    else if(trace.algorithm==="binary-search"){
      if(n.lineId==="mid")numeric("What index will mid become?",n.variables.mid,["pointer-updates"],"mid = low + floor((high − low) / 2). "+n.reasoning);
      else if(n.lineId==="right"||n.lineId==="left"){
        const ptr=n.lineId==="right"?"low":"high";
        numeric("What will the new "+ptr+" index be after this comparison?",n.variables[ptr],["pointer-updates","search-invariants"],n.reasoning);
      }else if(s.lineId==="mid"&&n.lineId==="equal"){
        const mid=Number(s.variables.mid),match=s.array[mid]===s.variables.target;
        const branch=trace.steps[i+2]?.lineId==="found"?trace.steps[i+2]:trace.steps[i+3];
        if(match||branch?.lineId==="right"||branch?.lineId==="left")add({kind:"choice",prompt:"What decision follows this midpoint comparison?",options:[choice("found","Return the midpoint — it matches"),choice("right","Eliminate the left half, including mid"),choice("left","Eliminate the right half, including mid")],answer:match?"found":branch!.lineId,concepts:["comparison-conditions","search-invariants"],explanation:branch?.reasoning??n.reasoning});
      }
    }else if(trace.algorithm==="bubble-sort"){
      if(s.lineId==="inner"&&n.lineId==="compare"){
        const idx=Number(s.variables.i),swap=s.array[idx]>s.array[idx+1];
        add({kind:"choice",prompt:"Will these adjacent values be swapped?",options:[choice("swap","Yes — swap them"),choice("keep","No — keep their order")],answer:swap?"swap":"keep",concepts:["comparison-conditions","sorting-logic"],explanation:n.reasoning});
      }else if(n.lineId==="assign"){
        const idx=Number(n.variables.i);numeric("What value will be copied to the left index?",n.array[idx],["sorting-logic"],n.reasoning);
      }
    }else if(trace.algorithm==="sliding-window"){
      if(n.lineId==="update")numeric("What will the running sum be after the window slides?",n.variables.sum,["window-updates"],n.reasoning);
      else if(n.lineId==="slide"){
        const outgoing=n.highlights.find(h=>h.kind==="outgoing")?.indices[0];
        if(outgoing!==undefined)numeric("Which index will leave the window next?",outgoing,["window-updates","pointer-updates"],"When the window advances by one, its old leftmost index leaves.");
      }else if(n.lineId==="max")numeric("What is the initial maximum window sum?",n.variables.max,["edge-cases","window-updates"],n.reasoning);
    }
  }
  if(list.length<=limit)return list;
  // Retain diverse decisions, spreading questions throughout the execution.
  const selected=new Set<number>();
  const byFamily=new Map<string,number>();
  list.forEach((q,i)=>{if(!byFamily.has(q.prompt))byFamily.set(q.prompt,i);});
  for(const i of byFamily.values())if(selected.size<limit)selected.add(i);
  for(let n=0;n<limit&&selected.size<limit;n++)selected.add(Math.round(n*(list.length-1)/Math.max(1,limit-1)));
  for(let i=0;selected.size<limit&&i<list.length;i++)selected.add(i);
  return [...selected].sort((a,b)=>a-b).map(i=>list[i]);
}
export function pendingPrediction(questions:readonly Prediction[],index:number,resolved:ReadonlySet<string>){
  return questions.find(q=>q.at===index&&!resolved.has(q.id));
}
