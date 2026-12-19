import type {Trace,TraceStep} from "./types.ts";
import {rowOf,type CellRow} from "./working.ts";

export type CollectionState={
  kind:"stack"|"queue";
  name:string;
  values:readonly (string|number)[];
};

// Node references are indices, not node values. Equal nodes remain distinct.
export function collectionOf(trace:Trace,step?:TraceStep):CollectionState|undefined{
  if(!step)return;
  if(trace.approach==="stack-of-nodes"&&step.variables.stored!=null)
    return {name:"nodes",kind:"stack",values:Array.from({length:Number(step.variables.stored)},(_,i)=>i)};
  const s=step.structure;
  if(!s||(s.kind!=="stack"&&s.kind!=="queue"))return;
  return {kind:s.kind,name:s.label.split(" · ")[0],values:s.items.map(item=>item.value)};
}

export function collectionChange(trace:Trace,step:TraceStep){
  const current=collectionOf(trace,step);
  if(!current)return;
  const {kind,values}=current,previous=collectionOf(trace,trace.steps[step.index-1]);
  const old=previous?.values??[];
  const rotation=step.lineId==="rotate"&&kind==="queue";
  const entering=values.length>old.length||rotation;
  const leaving=values.length<old.length||rotation;
  const fromFront=kind==="queue";
  const removed=step.lineId==="pop"?step.variables.removed:null;
  const outgoing=leaving?(removed??old[fromFront?0:old.length-1]):undefined;
  const incoming=entering?values.at(-1):undefined;
  return {...current,entering,leaving,outgoing,incoming,rotation,initialized:!previous&&values.length>1};
}

export function bufferRows(trace:Trace,step:TraceStep):readonly CellRow[]{
  if(step.buffers)return step.buffers;
  const {algorithm:id,input}=trace;
  const {variables:v,lineId:op,structure:s}=step;
  if(trace.approach==="store-node-references"&&v.stored!=null){
    return [rowOf("nodes",Array.from({length:Number(v.stored)},(_,i)=>i),{write:op==="save"?Number(v.head):undefined})];
  }
  if(id==="two-sum"&&Array.isArray(step.result?.value))
    return [rowOf("result",step.result.value,{allocate:true})];
  if((trace.approach==="prefix-table"||trace.approach==="prefix-differences")&&s){
    return [rowOf("pre",s.items.map(x=>Number(x.value)),{
      size:input.array.length+1,allocate:op==="prefix",write:op==="acc"?Number(v.i)+1:undefined,
      read:op==="acc"?[Number(v.i)]:op==="calc"?[Number(v.i),Number(v.i)+Number(v.k)]:undefined
    })];
  }
  return [];
}

export function outputRow(trace:Trace,step:TraceStep):CellRow|undefined{
  const values=step.structure?.output;
  if(!values)return;
  const old=trace.steps[step.index-1]?.structure?.output;
  const write=step.lineId==="resolve"?Number(step.variables.j):values.findIndex((n,i)=>old?.[i]!==n);
  const fixed=trace.approach==="shift-after-serving"||trace.approach==="use-the-input-as-a-stack";
  return rowOf("out",values,{
    size:fixed?trace.input.array.length:values.length,
    write:!old||write<0?undefined:write,
    allocate:!old
  });
}
