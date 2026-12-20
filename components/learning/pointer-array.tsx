import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import { ArrowRight } from "lucide-react";
import type { TraceStep } from "@/lib/algorithms/types";
import type { PointerHistory } from "@/lib/algorithms/pointer-history";
import { cn } from "@/lib/utils";
import { Typed } from "./working-panel";

type Props={
  step:TraceStep; previous?:TraceStep; history:PointerHistory; isText:boolean;
  tracked:boolean; search:boolean; focusRef:RefObject<HTMLDivElement|null>;
};

export function PointerArray({step,previous,history,isText,tracked,search,focusRef}:Props){
  const {current,previous:past,moving}=history;
  const board=useRef<HTMLDivElement>(null);
  const trail=past.length>0;
  const outside=(index:number)=>index<0||index>=step.array.length;
  const values=step.array.map(v=>isText?(v===32?"␣":String.fromCharCode(v)):String(v));
  const style={
    "--digits":Math.max(...values.map(v=>v.length)),
    "--name-size":Math.max(0,...current.map(p=>p.name.length),...past.map(p=>p.name.length))
  } as CSSProperties;

  // For long arrays keep the comparison visible even if a pointer is
  // outside the viewport. Measure the cells alone, independent of the key.
  useLayoutEffect(()=>{
    const node=board.current,strip=focusRef.current;
    const track=strip?.querySelector<HTMLElement>(".array-track");
    if(!node||!strip||!track||!tracked)return;
    function fit(){
      if(!node||!strip||!track)return;
      const first=track.querySelector<HTMLElement>("[data-index='0']");
      const end=track.lastElementChild;
      if(!first||!end)return;
      const width=end.getBoundingClientRect().right-first.getBoundingClientRect().left;
      node.dataset.overflow=String(width+48>strip.clientWidth);
    }
    fit();
    const observer=new ResizeObserver(fit);
    observer.observe(strip);
    observer.observe(track);
    return ()=>observer.disconnect();
  },[step,tracked,focusRef]);

  return <div ref={board} className="pointer-array" data-tracked={tracked} data-trail={trail}
    data-boundary={[...past,...current].some(p=>outside(p.index))} style={style}>
    <div className="array-scroll" ref={focusRef} tabIndex={0} aria-label="Algorithm array visualization; scroll horizontally for all elements">
      <div className="array-track">
        {tracked&&<div className="pointer-axis" aria-hidden="true"><span>Now</span>{trail&&<span>Prev</span>}</div>}
        {values.map((display,index)=>{
          const range=step.ranges.find(r=>index>=r.start&&index<=r.end);
          const highlights=step.highlights.filter(h=>h.indices.includes(index));
          const kind=highlights.find(h=>h.kind==="found")?.kind??highlights[0]?.kind;
          const eliminated=search&&!range&&(!step.terminal||tracked)&&kind!=="found";
          return <div data-index={index} className="array-group" key={index}>
            <div className="pointer-slot">{current.filter(p=>p.index===index).map(p=>{
              const from=past.find(old=>old.name===p.name);
              const shift=from&&moving.includes(p.name)&&!outside(from.index)?from.index-index:0;
              return <span key={p.name} className="pointer" data-tone={p.tone}
                aria-label={`Current ${p.name} at index ${index}`} data-move={!!shift}
                style={{"--hops":shift} as CSSProperties}>{p.name}</span>;
            })}</div>
            <div className={cn("array-cell",range&&`range-${range.kind}`,eliminated&&"cell-eliminated",kind&&`highlight-${kind}`)}
              aria-label={`Index ${index}, value ${display}${range?`, ${range.kind}`:""}${kind?`, ${kind}`:""}`}>
              <span key={display} className="cell-value">{previous&&previous.array[index]!==step.array[index]?<Typed>{display}</Typed>:display}</span>
            </div>
            <span className="array-index">{index}</span>
            {trail?<div className="past-slot">
              {past.filter(p=>p.index===index).map(p=>{
                const changed=!current.some(now=>now.name===p.name&&now.index===index);
                return <span key={p.name} className="past-pointer" data-moved={changed} data-tone={p.tone}
                  aria-label={`Previous ${p.name} at index ${index}, ${changed?"superseded":"unchanged"}`}>{p.name}</span>;
              })}
            </div>:<div className="cell-tag">{kind==="outgoing"?"out":kind==="incoming"?"in":kind==="swap"?"swap":kind==="found"?"found":kind==="compare"?"compare":kind==="active"?"active":range?.kind==="sorted"?"fixed":""}</div>}
          </div>;
        })}
      </div>
    </div>
    {trail&&<div className="pointer-summary" aria-label="Previous and current pointer positions">
      <span>Prev</span>
      {past.map(old=>{
        const next=current.find(p=>p.name===old.name);
        const moved=next?.index!==old.index;
        return <span key={old.name} data-tone={old.tone}>
          {old.name} {moved?<><s>{old.index}</s><ArrowRight size={12} aria-label="now"/>{next?.index??"–"}</>:old.index}
        </span>;
      })}
    </div>}
  </div>;
}
