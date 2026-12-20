import type { Pointer, Trace, TraceStep } from "./types.ts";

export type PointerHistory = {
  current: readonly Pointer[];
  previous: readonly Pointer[];
  // Only pointers moving on this particular line should animate.
  moving: readonly string[];
};

function at(pointers:readonly Pointer[], name:string) {
  return pointers.find(p=>p.name===name)?.index;
}

// Step numbers count executed lines. A comparison, a branch and a return can
// all describe the same iteration. Find the last distinct set of positions
// from the trace itself so rewind, seek and both sides of a lab stay independent.
export function pointerHistory(trace:Trace, step:TraceStep):PointerHistory {
  const bounds=typeof step.variables.low==="number"&&typeof step.variables.high==="number";
  let current=step.pointers;
  if(bounds){
    // Some boundary searches record indices only in the variables on return.
    if(!current.length)current=[
      {name:"low",index:Number(step.variables.low),tone:"teal"},
      {name:"high",index:Number(step.variables.high),tone:"blue"}
    ];
    // On the assignment line mid is still a valid operand in the code, but
    // belongs to the range we just finished, not the newly narrowed range.
    if(step.lineId==="right"||step.lineId==="left")current=current.filter(p=>p.name!=="mid");
  }
  const empty={current,previous:[],moving:[]};
  if(!current.length||!step.array.length)return empty;

  for(let i=step.index-1;i>=0;i--){
    const earlier=trace.steps[i];
    const previous=earlier.pointers;
    if(bounds){
      // Take the whole previous search, including its mid even while the
      // new guard is being tested. Never calculate the next mid in advance.
      if(earlier.lineId!=="mid"&&earlier.lineId!=="middle")continue;
      if(earlier.variables.low===step.variables.low&&earlier.variables.high===step.variables.high)continue;
    }else{
      if(!previous.length)continue;
      // Do not compare unrelated phases such as reading and writing a buffer.
      if(previous.length!==current.length||current.some(p=>at(previous,p.name)===undefined))break;
      if(current.every(p=>at(previous,p.name)===p.index))continue;
    }
    const last=trace.steps[step.index-1].pointers;
    const moving=current.filter(p=>at(previous,p.name)!==p.index&&at(last,p.name)!==p.index).map(p=>p.name);
    return {current,previous,moving};
  }
  return empty;
}
