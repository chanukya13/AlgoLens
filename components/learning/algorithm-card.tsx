import Link from "next/link";
import { useProgress } from "@/components/intelligence/progress-provider";
import { Prerequisites } from "./path-guide";
import { Check,ChevronDown,ListFilter } from "lucide-react";
import { getAlgorithm } from "@/lib/algorithms";
import type { ModelId, Topic } from "@/lib/algorithms/topics";
import { problemInfo } from "@/lib/algorithms/problem-info";

export function TopicSketch({name}:{name:Topic["name"]}){
 const text={
  Arrays:["4","2","7","5"],Strings:["c","o","d","e"],"Hash Table":["a:2","b:1"],Stack:["9","2","1"],Queue:["5","2","8"],"Linked List":["2","4","8"],
  Recursion:["f(2)","f(1)"],Sorting:[],"Searching":["1","3","6","8","9"],"Two Pointers":["1","4","6","9"],"Prefix Sum":["0","2","6","9"],"Sliding Window":["1","5","2","3","4"],
  Matrix:[],"Binary Tree":[],"Bit Manipulation":["1","0","1","1"],"Number Theory":["2","×","3"]
 }[name];
 const tree=name==="Binary Tree",list=name==="Linked List",stack=name==="Stack";
 const positions=tree?[[54,10],[32,29],[76,29],[20,48],[44,48],[64,48],[88,48]]:list?[[19,28],[54,28],[89,28]]:[];
 const gap=104/text.length;
 return <svg viewBox="0 0 108 58" width="108" height="58" fill="none" className="topic-sketch" aria-hidden="true">
  {positions.map(([x,y],i)=>{
   const parent=positions[tree?Math.floor((i-1)/2):i-1];
   return parent?<path key={i} d={"M"+parent.join(" ")+" L"+x+" "+y} stroke="currentColor" strokeWidth="1.5" opacity=".65"/>:null;
  })}
  {positions.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r={tree?6:11} className={i===0?"inked":"plain"}/>{list&&<><text x={x} y={y} className={i===0?"inverted":""}>{text[i]}</text>{i<2&&<path d={"M"+(x+17)+" 24 l5 4 -5 4"} stroke="currentColor" strokeWidth="1.5"/>}</>}</g>)}
  {name==="Matrix"&&Array.from({length:12},(_,i)=><rect x={18+i%4*19} y={3+Math.floor(i/4)*18} width="15" height="14" rx="3" key={i} className={i>=4&&i<8?"inked":"plain"}/>)}
  {name==="Sorting"&&[16,30,23,40,48].map((h,i)=><rect key={i} x={i*20+7} width={14} height={h} y={53-h} rx={3} className={i>2?"inked":"plain"}/>)}
  {!list&&text.map((v,i)=>{
   const on=name==="Sliding Window"?i>0&&i<4:name==="Two Pointers"?i===0||i===3:name==="Searching"?i===2:stack||name==="Queue"?i===0:i===1;
   const x=stack?54:2+(i+.5)*gap,y=stack?11+i*18:29;
   return <g key={i} transform={"translate("+x+" "+y+")"}><rect x={stack?-25:2-gap/2} width={stack?50:gap-4} y={stack?-7:-12} height={stack?14:24} rx="4" className={on?"inked":"plain"}/><text className={on?"inverted":""} y=".5">{v}</text></g>;
  })}
 </svg>;
}
export function TopicCard({topic,order,ids,details,counts,open,toggle}:{
 counts:Record<string,number>; topic:Topic; order:number; ids:readonly ModelId[];
 details:boolean; open:boolean; toggle:()=>void;
}){
 const {data}=useProgress();
 const covered=topic.models.filter(id=>data.completed.includes(id)).length;
 const panelId="topic-"+order;
 const number="TOPIC "+String(order).padStart(2,"0")+(covered?" · "+covered+"/"+topic.models.length+" DONE":"");
 const lessons=<>
  <div className="model-list">{ids.map(id=>{
    const a=getAlgorithm(id)!;
    return <div className="lesson-actions" key={id}><Link href={"/algorithms/"+id+"/"} prefetch={false} className="problem-row">
     {data.completed.includes(id)?<span className="problem-number lesson-done"><Check size={16}/><span className="sr-only">Completed</span></span>:<span className="problem-number">{topic.models.findIndex(m=>m===id)+1}</span>}
     <div><strong>{problemInfo(id).name}</strong>{details&&<small>{a.difficulty} <span>·</span> <span className="approach-count">{counts[id]} approaches</span><br/><span className="cost">{a.time} time</span> <span>·</span> <span className="cost">{a.space} space</span></small>}</div>

    </Link><Link href={"/problems/"+id+"/"} prefetch={false} className="lesson-practice" aria-label={"Practice "+problemInfo(id).name}>Practice</Link></div>;
  })}</div>
  {details&&<details className="topic-details"><summary><ListFilter size={14}/> Problem details</summary>
    {ids.map(id=><div key={id}><strong>{problemInfo(id).name}</strong><p>{problemInfo(id).description}</p><p>Prerequisites · {getAlgorithm(id)!.prerequisites.join(", ")}</p></div>)}
  </details>}
 </>;
 if(!details)return <article className="panel topic-card" data-area={topic.group}>
   <header>
     <div className="topic-heading"><div><span>{number}</span><h2>{topic.name}</h2></div><TopicSketch name={topic.name}/></div>
     <p>{topic.intro}</p>
   </header>
   {lessons}
 </article>;
 return <article className="panel topic-card" data-area={topic.group} data-open={open}>
  <h2>
   <button type="button" className="topic-toggle" aria-expanded={open} aria-controls={panelId}
    aria-labelledby={panelId+"-name"} aria-describedby={panelId+"-count"} onClick={event=>{
      const button=event.currentTarget;
      toggle();
      // Collapsing an earlier topic can move the chosen heading above the viewport.
      if(!open)requestAnimationFrame(()=>{
        const rect=button.getBoundingClientRect();
        if(button.isConnected&&(rect.top<76||rect.bottom>window.innerHeight-110))
          button.scrollIntoView({block:"start"});
      });
    }}>
     <TopicSketch name={topic.name}/>
     <span className="topic-label"><small>{number}</small><span id={panelId+"-name"}>{topic.name}</span></span>
     <span className="topic-summary">{topic.intro}</span>
     <span id={panelId+"-count"} className="topic-count">{ids.length} {ids.length===1?"problem":"problems"}</span>
     <ChevronDown size={19} aria-hidden="true"/>
   </button>
  </h2>
  <div id={panelId} hidden={!open} className="topic-lessons">
   {open&&<>
    <div className="topic-intro"><p>{topic.intro}</p><Prerequisites topic={topic}/></div>
    {lessons}
   </>}
  </div>
 </article>;
}
