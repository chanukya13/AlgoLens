import {Typed} from "./working-panel";
import type { TraceStep } from "@/lib/algorithms/types";
import { ArrowLeft,ArrowRight } from "lucide-react";

function selected(step:TraceStep,i:number){
 return step.highlights.some(h=>h.indices.includes(i));
}
export function GridView({step,output=false}:{step:TraceStep;output?:boolean}){
 const grid=output?step.structure:undefined;
 const values=grid?grid.items.map(item=>item.value):step.array;
 const columns=grid?.columns??step.gridColumns!;
 const rows=values.length/columns;
 return <table className="matrix-view" aria-label={grid?.label??"Matrix with zero-based coordinates"}>
  <thead><tr><th aria-label="Row and column"/>{Array.from({length:columns},(_,c)=><th key={c} scope="col">{c}</th>)}</tr></thead>
  <tbody>{Array.from({length:rows},(_,r)=><tr key={r}><th scope="row">{r}</th>
    {values.slice(r*columns,(r+1)*columns).map((value,c)=>{
     const i=r*columns+c;
     return <td key={i} data-index={i} data-hot={grid?grid.active===i:selected(step,i)}>{grid&&step.lineId==="write"&&grid.active===i?<Typed key={step.index} delay={.5}>{String(value)}</Typed>:value}</td>;
    })}
  </tr>)}</tbody>
 </table>;
}
export function BitView({step}:{step:TraceStep}){
 const {value,position}=step.bits!;
 return <div className="bit-diagram"><div className="bit-grid">
  {Array.from({length:16},(_,offset)=>{
   const index=15-offset,bit=(value>>index)&1;
   return <div key={index} data-on={bit===1} data-hot={position===index}><span>{bit}</span><small>{index}</small></div>;
  })}
 </div><p>{value} in binary · Bit 0 is on the right.</p></div>;
}
export function TreeView({step}:{step:TraceStep}){
 const levels=Math.floor(Math.log2(step.array.length))+1;
 const nodeWidth=Math.max(34,15+Math.max(...step.array.map(n=>String(n).length))*8);
 const width=Math.max(260,(nodeWidth+10)*2**(levels-1));
 const points=step.array.map((_,i)=>{
  const level=Math.floor(Math.log2(i+1)),capacity=2**level;
  return {x:(i-capacity+1.5)*width/capacity,y:22+level*58};
 });
 return <svg className="tree-view" viewBox={"0 0 "+width+" "+(levels*58-12)} width={width} height={levels*58-12} role="img" aria-label={"Binary tree in level order "+step.array.join(", ")+". Visited indices "+(step.treeVisited!.join(", ")||"none")}>
  {points.slice(1).map(({x,y},i)=>{
   const origin=points[Math.floor(i/2)];
   return <line key={i} x1={origin.x} y1={origin.y} x2={x} y2={y}/>;
  })}
  {points.map(({x,y},i)=><g key={i} data-index={i} data-seen={step.treeVisited!.includes(i)} data-hot={selected(step,i)}>
    <rect x={x-nodeWidth/2} y={y-16} rx={16} width={nodeWidth} height={32}/>
    <text x={x} y={y+1}>{step.array[i]}</text>
  </g>)}
 </svg>;
}
export function ListView({step}:{step:TraceStep}){
 const items=step.structure!.items;
 return <div className="linked-view">
  {items.map(({value,label,next},i)=>{
   const prev=items[i+1]?.next===label;
   const forward=next===items[i+1]?.label;
   const bindings="prev" in step.variables?["prev","curr","next"].filter(k=>step.variables[k]===label):step.pointers.filter(p=>p.index===i).map(p=>p.name);
   return <div className="linked-pair" key={i}><div className="linked-node" data-index={i} data-hot={selected(step,i)}>
    <div className="node-refs">{bindings.map(ref=><span key={ref}>{ref}</span>)}</div>
    <div className="linked-block"><small>{label}</small><strong>{value}</strong></div>
    <small className="next-ref">→ {next}</small>
   </div>
   {i<items.length-1&&<div className="list-connector" aria-hidden>{forward?<ArrowRight size={21}/>:prev?<ArrowLeft size={21}/>:null}</div>}</div>;
  })}
 </div>;
}
