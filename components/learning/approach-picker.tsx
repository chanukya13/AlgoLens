"use client";
import {useState} from "react";
import {Check,Clock3,Layers,GitFork,ChevronDown} from "lucide-react";
import type {Approach} from "@/lib/algorithms/approaches/kit";

type Props={
 methods:readonly Approach[];
 active:Approach;
 onChange:(method:Approach)=>void;
};
export function ApproachPicker({methods,active,onChange}:Props){
 const [compare,setCompare]=useState(false);
 return <section className="approach-picker" aria-label="Solution approaches">
  <div className="approach-heading">
   <h2><GitFork size={18}/> Solution approaches</h2>
   <button type="button" className="compare-trigger" aria-expanded={compare} aria-controls="cost-details" onClick={()=>setCompare(v=>!v)}>
     {compare?"Selected only":"Compare all"} <ChevronDown size={16}/>
   </button>
  </div>
  <div className="approach-tabs" role="group" aria-label="Choose an approach" style={{gridTemplateColumns:"repeat("+methods.length+", minmax(0, 1fr))"}}>
   {methods.map(m=><button key={m.key} type="button" aria-pressed={active.key===m.key} onClick={()=>onChange(m)} className="approach-tab">
    <span className="approach-tier">{m.tier}{active.key===m.key&&<Check size={15} strokeWidth={2.6}/>}</span>
    <strong>{m.title}</strong>
    <span className="method-cost"><span title="Time"><Clock3 aria-label="Time" size={14}/>{m.time}</span><span title="Space"><Layers aria-label="Space" size={14}/>{m.space}</span></span>
   </button>)}
  </div>
  <div id="cost-details" className={compare?"cost-details comparing":"cost-details"}>
   {(compare?methods:[active]).map(m=><article key={m.key} data-selected={m===active}>
    <p className="method-idea">{compare&&<strong>{m.title} · </strong>}{m.idea}</p>
    <div className="cost-pair">
     <div><h3><Clock3 size={15}/> Time <code>{m.time}</code></h3><p>{m.timeWhy}</p></div>
     <div><h3><Layers size={15}/> Space <code>{m.space}</code></h3><p>{m.spaceWhy}</p></div>
    </div>
   </article>)}
  </div>
 </section>;
}
