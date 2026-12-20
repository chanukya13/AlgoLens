"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowDown, ArrowRight, Check, CornerLeftUp, Split, Workflow } from "lucide-react";
import type { Trace, TraceStep } from "@/lib/algorithms/types";
import { collectionChange } from "@/lib/algorithms/collections";
import type { CellRow, Decision, Working } from "@/lib/algorithms/working";

// The complete value stays available to screen readers. In the visual layer a
// monospace character is uncovered at each tick, with no React timer per glyph.
export function Typed({children, delay=0, duration=.42}: {children:string; delay?:number; duration?:number}) {
  const style = {
    "--letters": Math.max(1,children.length), "--start": delay, "--span": duration
  } as CSSProperties;
  return <span className="flow-type" style={style}>{children}</span>;
}

function Fork({decision}: {decision:Decision}) {
  return <div className="flow-fork">
    {[true,false].map(value=>{
      const taken=value===decision.value;
      return <div className="flow-route" key={String(value)} data-taken={taken}>
        <svg aria-hidden="true" viewBox="0 0 100 24" preserveAspectRatio="none">
          <path d={value?"M100 0 V5 Q100 10 95 10 H55 Q50 10 50 15 V23":"M0 0 V5 Q0 10 5 10 H45 Q50 10 50 15 V23"} />
        </svg>
        <div className="flow-target">
          <strong>{taken&&<Check size={15} strokeWidth={3} aria-hidden="true"/>}{value?"True":"False"}
            {taken&&<span className="sr-only">, branch taken</span>}
          </strong>
          <span>{value?decision.yes:decision.no}</span>
        </div>
      </div>;
    })}
  </div>;
}

export function Formula({work,terminal}: {work:Working;terminal:boolean}) {
  const {expression,evaluation,decision,next,repeat,division}=work;
  return <div className="flow-operation" data-terminal={terminal}>
    <div className="flow-formula">
      {decision&&<span className="flow-key"><Split size={15} aria-hidden="true"/>{decision.keyword}</span>}
      <Typed duration={evaluation ? .43 : .58}>{expression}</Typed>
      {evaluation&&<span className="flow-eval">
        <ArrowRight size={17} className="flow-later" aria-hidden="true"/>
        <Typed delay={.46} duration={.33}>{evaluation}</Typed>
      </span>}
      {division&&<span className="division-note flow-arrive">
        Keep {division.quotient}, drop remainder {division.remainder}
      </span>}
    </div>
    {decision?<Fork decision={decision}/>:next?<div className="flow-next flow-arrive" data-repeat={repeat}>
      <ArrowDown size={21} aria-hidden="true"/>
      <span>{repeat&&<CornerLeftUp size={16} aria-hidden="true"/>}{next}</span>
    </div>:null}
  </div>;
}

export function Row({row,index}: {row:CellRow;index:number}) {
  const ref=useRef<HTMLDivElement>(null);
  const size=row.size??row.values.length;
  const focus=row.write??row.read?.at(-1);
  useEffect(()=>{
    const strip=ref.current;
    if(!strip)return;
    // Scroll only this row. Moving the entire page would separate code and flow.
    function center(){
      if(!strip)return;
      const cell=strip.querySelector<HTMLElement>('[data-slot="'+focus+'"]');
      if(!cell)return;
      const edge=strip.getBoundingClientRect(), box=cell.getBoundingClientRect();
      if(box.left<edge.left||box.right>edge.right){
        strip.scrollLeft+=box.left-edge.left+(box.width-edge.width)/2;
      }
    }
    center();
    const observer=new ResizeObserver(center);
    observer.observe(strip);
    return ()=>observer.disconnect();
  },[focus,index]);
  return <div className="work-row">
    <strong>{row.name}</strong>
    <div className="work-scroll" ref={ref} tabIndex={0} role="group" aria-label={`${row.name} array, ${size} slots`}>
      <div className="work-slots">
        {size===0&&<span className="work-empty">[ ] Empty</span>}
        {Array.from({length:size},(_,i)=>{
          const write=row.write===i, read=row.read?.includes(i);
          const value=String(row.values[i]??0);
          return <div key={i} data-slot={i} data-read={read} data-write={write} data-pending={i>=row.values.length}
            aria-label={`${row.name}[${i}] = ${value}${write?", written":read?", read":""}`}>
            <div className="work-cell">
              {row.allocate?<Typed delay={.47+.46*i/size} duration={.06}>{value}</Typed>:
               write?<Typed key={index} delay={.8} duration={.19}>{value}</Typed>:value}
            </div>
            <small>{i}</small>
          </div>;
        })}
      </div>
    </div>
  </div>;
}

// The previous item remains visible only as an explicitly labelled departure.
// The row itself always contains the exact items present at this step.
export function Collection({trace,step}:{trace:Trace;step:TraceStep}){
  const box=useRef<HTMLDivElement>(null);
  const change=collectionChange(trace,step);
  useEffect(()=>{
    const node=box.current;
    if(!node)return;
    node.scrollLeft=node.dataset.side==="front"?0:node.scrollWidth;
  },[step.index]);
  if(!change)return null;
  const {name,kind,values,entering,leaving,incoming,outgoing,rotation,initialized}=change;
  const stack=kind==="stack";
  const label=name.toLowerCase()===kind?name:name+" · "+kind;
  return <div className="collection" data-kind={kind}>
    <div className="collection-caption">
      <strong>{label}</strong>
      {rotation?<span>Front → rear · {incoming}</span>:initialized?<span>{values.length} loaded</span>:
       leaving?<span className="collection-left" key={step.index}>{stack?"Pop":"Dequeue"} {outgoing}</span>:
       entering?<span className="collection-joined" key={step.index}>{stack?"Push":"Enqueue"} {incoming}</span>:
       <span>Size {values.length}</span>}
    </div>
    {leaving&&<span key={"exit"+step.index} aria-hidden="true" className="collection-exit">{outgoing}</span>}
    <div className="collection-track" tabIndex={0} ref={box} role="group" aria-label={kind+" contents"}
      data-side={!stack&&leaving&&!rotation?"front":"back"}>
      {!values.length&&<span className="collection-empty">Empty</span>}
      {values.map((value,i)=>{
        const last=i===values.length-1,added=entering&&last;
        const position=stack?(last?"top":i):(i===0?"front":last?"rear":i);
        return <div className="collection-item" data-enter={added} data-shift={!stack&&leaving&&!added}
          key={i+"-"+step.index} aria-label={position+" · "+value}>
          <b>{added||initialized?<Typed delay={initialized ? .7*i/values.length : .47} duration={initialized ? .22 : .28}>{String(value)}</Typed>:value}</b>
          <small>{position}</small>
        </div>;
      })}
    </div>
  </div>;
}

function RecentDivisors({trace,step}: {trace:Trace;step:TraceStep}) {
  // Scan backwards from the current event. Seeking back cannot reveal a later test.
  const trials:TraceStep[]=[];
  for(let i=step.index;i>=0&&trials.length<5;i--){
    const trial=trace.steps[i];
    if(trial.lineId==="test")trials.unshift(trial);
  }
  if(!trials.length)return null;
  return <div className="flow-history" aria-label="Recent divisor tests">
    <div><span>Divisor</span><span>Remainder</span></div>
    {trials.map((trial,i)=><div key={trial.index} data-factor={trial.variables.remainder===0}
      className={step.index===trial.index?"flow-arrive":undefined}>
      <span>{i===0&&Number(trial.variables.d)>2?"… ":""}{trial.variables.d}</span>
      <strong>{trial.variables.remainder}</strong>
    </div>)}
  </div>;
}

// Match the names in the Python sources without changing shared snapshots.
export function pythonFormula(work:Working, arraySum:boolean):Working {
  const format=(value:string)=>{
    const text=value.replace(/\bfalse\b/g,"False").replace(/\btrue\b/g,"True");
    return arraySum?text.replace(/\bsum\b/g,"total"):text;
  };
  const {decision}=work;
  return {...work,expression:format(work.expression),evaluation:work.evaluation&&format(work.evaluation),
    decision:decision&&{...decision,yes:format(decision.yes),no:format(decision.no)}};
}

export function WorkingPanel({work,step,trace,line,language}: {work:Working;step:TraceStep;trace:Trace;line:number;language:string}) {
  const rows=work.rows;
  const history=trace.algorithm==="is-prime";
  const context=!rows&&step.structure?.kind==="sequence"?step.structure:undefined;
  return <section className="panel visual-panel working-panel" aria-label="Execution visualization" data-arrays={rows?.length??0}>
    <div className="panel-heading">
      <span className="panel-title"><Workflow size={18}/> Execution flow</span>
      <span className="work-line">Line {line}</span>
    </div>
    <div className="visual-inner working-area">
      <div className="work-content">
        {rows?.[0]&&<Row key={rows[0].name} row={rows[0]} index={step.index}/>}
        <div className="flow-live" aria-live="polite" aria-atomic="true">
          <Formula key={step.index} work={language==="python"?pythonFormula(work,trace.algorithm==="array"||trace.algorithm==="recursion"):work} terminal={step.terminal}/>
        </div>
        {rows?.slice(1).map(row=><Row key={row.name} row={row} index={step.index}/>)}
        <Collection trace={trace} step={step}/>
        {history&&<RecentDivisors trace={trace} step={step}/>}
        {context&&context.items.length>0&&<div className="flow-context">
          <span>{context.label}</span>
          <strong>{context.items.length>6?"… ":""}{context.items.slice(-6).map(item=>item.value).join("  ")}</strong>
        </div>}
      </div>
    </div>
  </section>;
}
