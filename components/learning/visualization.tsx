"use client";
import { useEffect,useRef } from "react";
import { Layers3, MoveHorizontal, Search, ArrowDownUp, ScanLine, ArrowRight } from "lucide-react";
import type { AlgorithmId, TraceStep } from "@/lib/algorithms/types";
import { textProblems, windowProblems, scalarProblems, listProblems, sortedProblems } from "@/lib/algorithms/topics";
import { GridView, TreeView, ListView, BitView } from "./structure-views";
import { Row, Typed } from "./working-panel";
import { cn } from "@/lib/utils";
export function Visualization({id,step,previous}:{id:AlgorithmId;step:TraceStep;previous?:TraceStep}){
  const focusRef=useRef<HTMLDivElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const output=step.structure?.output;
  const written=output?.findIndex((n,i)=>previous?.structure?.output?.[i]!==n);
  useEffect(()=>{
    const strip=track.current;
    const cell=strip?.querySelector<HTMLElement>('[data-updated="true"]');
    if(!strip||!cell)return;
    const edge=strip.getBoundingClientRect(), box=cell.getBoundingClientRect();
    if(box.left<edge.left||box.right>edge.right)strip.scrollLeft+=box.left-edge.left+(box.width-edge.width)/2;
  },[step.index]);
  const isText=textProblems.has(id),list=listProblems.has(id),tree=!!step.treeVisited,grid=!!step.gridColumns;
  const sorting=id.endsWith("-sort")||id==="sort-colors",search=sortedProblems.has(id)&&id!=="two-pointers";
  const windowView=windowProblems.has(id)||id==="flip-ones"||id==="shortest-window";
  const meta=list?"Node links":grid?"Row and column indices":tree?"Binary tree":step.bits?"Bit positions":search?"Search space":sorting?"Array order":windowView?"Current window":isText?"Character positions":scalarProblems.has(id)?"Input value":"Input positions";
  const active=step.highlights.find(h=>h.kind==="found"||h.kind==="swap"||h.kind==="compare"||h.kind==="incoming"||h.kind==="active")?.indices[0] ?? step.pointers.find(p=>p.name==="mid"||p.name==="i"||p.name==="right")?.index;
  useEffect(()=>{
    const scroller=focusRef.current; if(!scroller||active===undefined)return;
    const cell=scroller.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if(cell){const bounds=scroller.getBoundingClientRect(),box=cell.getBoundingClientRect();
      const left=box.left<bounds.left||box.right>bounds.right?scroller.scrollLeft+box.left-bounds.left-scroller.clientWidth/2+box.width/2:scroller.scrollLeft;
      const top=box.top<bounds.top||box.bottom>bounds.bottom?scroller.scrollTop+box.top-bounds.top-scroller.clientHeight/2+box.height/2:scroller.scrollTop;
      if(left!==scroller.scrollLeft||top!==scroller.scrollTop)scroller.scrollTo({left,top,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
  },[active,step.index]);
  return <section className="panel visual-panel" aria-label="Execution visualization">
    <div className="panel-heading"><span className="panel-title"><Layers3 size={18}/> Execution visualization</span><span className="pill">{step.bits?"16 bits":grid?step.array.length/step.gridColumns!+" × "+step.gridColumns:step.array.length+" "+(list||tree?"nodes":isText?"characters":step.array.length===1?"element":"elements")}</span></div>
    <div className="visual-inner">
      <div className="visual-meta"><span>{id==="binary-search"?<Search size={15}/>:id==="bubble-sort"?<ArrowDownUp size={15}/>:<ScanLine size={15}/>} {meta}</span><span className="mono">{step.terminal?"Finished":"Step "+(step.index+1)}</span></div>
      {step.array.length===0?<div className="empty-array"><Layers3 size={31}/><strong>{isText?"Empty string":list?"Empty list":tree?"Empty tree":"Empty array"}</strong><p>No elements to display. Follow the trace to see how the algorithm handles it.</p></div>:step.bits?<BitView step={step}/>:grid||tree||list?<div ref={focusRef} className="structure-scroll" tabIndex={0} aria-label={meta}>
        {grid?<GridView step={step}/>:tree?<TreeView step={step}/>:<ListView step={step}/>}
      </div>:<div className="array-scroll" ref={focusRef} tabIndex={0} aria-label="Algorithm array visualization; scroll horizontally for all elements">
        <div className="array-track">
          {step.array.map((value,index)=>{
            const display=isText?(value===32?"␣":String.fromCharCode(value)):value;
            const range=step.ranges.find(r=>index>=r.start&&index<=r.end);
            const highlights=step.highlights.filter(h=>h.indices.includes(index));
            const kind=highlights.find(h=>h.kind==="found")?.kind??highlights[0]?.kind;
            const pointers=step.pointers.filter(p=>p.index===index);
            return <div data-index={index} className="array-group" key={index}>
              <div className="pointer-slot">{pointers.map(p=><span key={p.name} className="pointer" data-tone={p.tone}>{p.name}</span>)}</div>
              <div className={cn("array-cell",range&&`range-${range.kind}`,search&&!range&&!step.terminal&&"cell-eliminated",kind&&`highlight-${kind}`)} aria-label={`Index ${index}, value ${display}${range?`, ${range.kind}`:""}${kind?`, ${kind}`:""}`}><span key={value} className="cell-value">{previous&&previous.array[index]!==value?<Typed>{String(display)}</Typed>:display}</span></div>
              <span className="array-index">{index}</span>
              <div className="cell-tag">{kind==="outgoing"?"out":kind==="incoming"?"in":kind==="swap"?"swap":kind==="found"?"found":kind==="compare"?"compare":kind==="active"?"active":range?.kind==="sorted"?"fixed":""}</div>
            </div>;
          })}
        </div>
      </div>}
      {step.pointers.some(p=>p.index<0||p.index>=step.array.length)&&<div className="out-of-range"><MoveHorizontal size={14}/> {step.pointers.filter(p=>p.index<0||p.index>=step.array.length).map(p=>`${p.name} = ${p.index}`).join(" · ")} (outside array bounds)</div>}
      {step.structure&&!list&&<div className="structure-panel" aria-label={step.structure.label}>
        <div className="structure-title"><Layers3 size={15}/>{step.structure.label}</div>
        {step.structure.columns?<div className="structure-scroll" tabIndex={0} aria-label="Output grid"><GridView step={step} output/></div>:step.structure.items.length===0?<p className="structure-empty">Empty · no items</p>:<div ref={track} className={cn("structure-track","structure-"+step.structure.kind)} tabIndex={0}>
          {step.structure.items.map((item,i)=><div className="structure-item" key={i}><span className="structure-cell-label">{item.label}</span><div className="structure-value" data-updated={!!previous&&previous.structure?.items[i]?.value!==item.value}>
              {previous&&previous.structure?.items[i]?.value!==item.value?<Typed key={step.index} delay={Math.min(i*.025,.52)}>{String(item.value)}</Typed>:item.value}
            </div>{item.next!==undefined&&<span className="structure-next"><ArrowRight size={13}/>{item.next}</span>}</div>)}
        </div>}
        {output&&<div className="structure-output"><strong>Output order</strong>
          <Row index={step.index} row={{name:"out",values:output,write:written===-1?undefined:written}}/>
        </div>}
      </div>}
      <div className="legend">
        {search?<><span><i className="legend-search"/> Candidate</span><span><i className="legend-compare"/> Compared</span><span><i className="legend-muted"/> Eliminated</span><span><i className="legend-sorted"/> Found</span></>:sorting?<><span><i className="legend-compare"/> Compare</span><span><i className="legend-swap"/> Swap</span><span><i className="legend-sorted"/> Fixed</span></>:windowView?<><span><i className="legend-search"/> Window</span><span><i className="legend-out"/> Outgoing</span><span><i className="legend-sorted"/> Incoming</span></>:<><span><i className="legend-compare"/> Active</span>{tree&&<span><i className="legend-sorted"/> Visited</span>}{list&&<span><ArrowRight size={13}/> Next node</span>}{step.pointers.length>0&&<span><i className="legend-search"/> Current pointers</span>}</>}
      </div>
    </div>
  </section>
}
