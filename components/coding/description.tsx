import Link from "next/link";
import {BookOpen,CornerDownRight,ExternalLink,FileText,Lightbulb,Maximize2,Minimize2} from "lucide-react";
import {getAlgorithm} from "@/lib/algorithms";
import {problemInfo} from "@/lib/algorithms/problem-info";
import type {ModelId} from "@/lib/algorithms/topics";
import {inputText,outputText,type Case} from "@/lib/coding/cases";
import {instructions} from "@/lib/coding/starters";
import {leetcode} from "@/lib/coding/related";
import {hint} from "@/components/ui/tools";

export function Difficulty({id}:{id:ModelId}){
  const level=getAlgorithm(id)!.difficulty;
  return <span className="study-level" data-level={level}>{level==="Intermediate"?"Medium":level}</span>;
}
type Props={id:ModelId;examples:Case[];choose:(item:Case)=>void;expanded:boolean;expand:()=>void;busy:boolean};
export function Description({id,examples,choose,expanded,expand,busy}:Props){
  const info=problemInfo(id);
  return <section className="panel problem-copy" aria-label="Problem description">
    <div className="coding-strip">
      <span><FileText size={17}/>Description</span>
      <Link href={"/algorithms/"+id+"/"} className="icon-action" {...hint("Learn")}><BookOpen size={17}/></Link>
      <a href={leetcode(id)} target="_blank" rel="noopener noreferrer" className="icon-action" {...hint("Related LeetCode problem")}><ExternalLink size={16}/></a>
      <button className="icon-action panel-expand" onClick={expand} {...hint(expanded?"Restore layout":"Expand description")}>{expanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
    </div>
    <div className="copy-content">
      <div className="question-heading"><h1>{info.name}</h1><Difficulty id={id}/></div>
      <p>{info.description}</p>
      <h2>Expected output</h2><p>{info.returns}</p>
      <p className="method-note">{instructions(id)}</p>
      {examples.map(item=><section key={item.label} className="coding-example">
        <div><h2>{item.label}</h2><button className="icon-action" disabled={busy} {...hint("Use "+item.label.toLowerCase()+" as input")} onClick={()=>choose(item)}><CornerDownRight size={16}/></button></div>
        <dl><dt>Input</dt><dd>{inputText(id,item)}</dd><dt>Output</dt><dd>{outputText(id,item.expected)}</dd></dl>
        {item.detail&&<p>{item.detail}</p>}
      </section>)}
      <h2>Constraints</h2><ul>{info.constraints.map(c=><li key={c}>{c}</li>)}</ul>
      <details><summary><Lightbulb size={16}/>Hint</summary><p>{getAlgorithm(id)!.intuition}</p>
        <Link href={"/algorithms/"+id+"/"}>Explore the visual lesson</Link>
      </details>
    </div>
  </section>;
}
