"use client";
import {useState} from "react";
import Link from "next/link";
import {AlignEndHorizontal,ArrowDownWideNarrow,ArrowLeftRight,Binary,BookOpen,Brackets,Check,ChevronDown,ChevronsDownUp,ChevronsUpDown,Circle,CircleCheck,CodeXml,Columns3,ExternalLink,GitBranch,Grid3X3,Hash,Layers3,Link2,ListOrdered,Plus,Repeat2,Search,SquareTerminal,TextCursorInput,Workflow,X} from "lucide-react";
import {orderedModels,topics,type ModelId,type Topic} from "@/lib/algorithms/topics";
import {problemInfo} from "@/lib/algorithms/problem-info";
import {leetcode} from "@/lib/coding/related";
import {hint} from "@/components/ui/tools";
import {useProgress} from "@/components/intelligence/progress-provider";
import {Difficulty} from "./description";

const symbols={
  "Number Theory":Hash, Sorting:ArrowDownWideNarrow, Searching:Search, Arrays:Brackets,
  "Two Pointers":ArrowLeftRight,"Prefix Sum":Plus,"Sliding Window":Columns3,Strings:TextCursorInput,
  "Hash Table":AlignEndHorizontal,"Linked List":Link2,Stack:Layers3,Queue:ListOrdered,
  Recursion:Repeat2,Matrix:Grid3X3,"Binary Tree":GitBranch,"Bit Manipulation":Binary
} satisfies Record<Topic["name"],typeof Workflow>;

function Exercise({id,solved}:{id:ModelId;solved:boolean}){
  const name=problemInfo(id).name;
  return <tr>
    <td><div className="sheet-name">
      {solved?<CircleCheck className="checked" aria-label="Solved" size={17}/>:<Circle size={15} aria-label="Unsolved"/>}
      <div><Link href={"/problems/"+id+"/"} prefetch={false}>{name}</Link><Difficulty id={id}/></div>
    </div></td>
    <td><Link href={"/algorithms/"+id+"/"} prefetch={false} data-tip="Learn" aria-label={"Learn "+name} className="icon-action"><BookOpen size={18}/></Link></td>
    <td><a href={leetcode(id)} aria-label={"Related LeetCode exercise for "+name} rel="noopener noreferrer" target="_blank" data-tip="Related LeetCode problem" className="icon-action leet-icon"><ExternalLink size={17}/></a></td>
    <td><Link className="icon-action open-ide" prefetch={false} href={"/problems/"+id+"/"} data-tip="Practice" aria-label={"Practice "+name}><CodeXml size={19}/></Link></td>
  </tr>;
}
export function PracticeIndex(){
  const {data,persistent}=useProgress();
  const solved=new Set(data.solved);
  const [query,search]=useState("");
  const [status,filter]=useState("All problems");
  const [expanded,setExpanded]=useState<string[]>([topics[0].name]);
  const term=query.trim().toLowerCase();
  const filtering=!!term||status!=="All problems";
  function visible(id:ModelId,topic:string){
    const matches=(topic+" "+problemInfo(id).name+" "+id.replaceAll("-"," ")).toLowerCase().includes(term);
    return matches&&(status==="All problems"||solved.has(id)===(status==="Solved"));
  }
  const shown=topics.map(t=>({...t,ids:t.models.filter(id=>visible(id,t.name))})).filter(t=>t.ids.length);
  const allOpen=expanded.length===topics.length;
  return <div className="page-width practice-index">
    <div className="practice-intro">
      <h1>Coding practice</h1>
      <div className="solved-total" data-tip={persistent?"Solved on this device":"Storage unavailable · session only"}>
        <CircleCheck size={17}/><strong>{solved.size} solved</strong>
        <progress value={solved.size} max={orderedModels.length} aria-label="Problems solved"/>
      </div>
    </div>
    <div className="practice-filters">
      <label className="sheet-search"><Search size={17}/><input aria-label="Search problems or topics" placeholder="Search topics or problems" value={query} onChange={e=>search(e.target.value)}/>{query&&<button {...hint("Clear search")} onClick={()=>search("")}><X size={16}/></button>}</label>
      <label className="coding-select"><select aria-label="Filter by status" value={status} onChange={e=>filter(e.target.value)}>{["All problems","Unsolved","Solved"].map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={15}/></label>
      {!filtering&&<button className="icon-action" {...hint(allOpen?"Collapse all":"Expand all")} onClick={()=>setExpanded(allOpen?[]:topics.map(t=>t.name))}>{allOpen?<ChevronsDownUp size={18}/>:<ChevronsUpDown size={18}/>}</button>}
      <Link href="/playground/" className="icon-action" {...hint("Open Playground")}><SquareTerminal size={18}/></Link>
    </div>
    {shown.length===0&&<div className="panel sheet-empty"><p>No problems match these filters.</p><button onClick={()=>{search("");filter("All problems");}}>Show all problems</button></div>}
    {shown.map(({name,models,ids})=>{
      const count=models.filter(id=>solved.has(id)).length;
      const open=filtering||expanded.includes(name);
      const Icon=symbols[name];
      const label=<><span className="topic-symbol"><Icon size={18}/></span><strong>{name}</strong>
        <span className="sheet-count">
          <span className="topic-bars" aria-hidden="true">{models.map(id=><i key={id} data-done={solved.has(id)}/>)}</span>
          {count===models.length?<Check size={16} aria-label="All solved"/>:count+" / "+models.length}
        </span></>;
      return <section className="sheet-topic" data-open={open} key={name}>
        <h2>{filtering?<span className="sheet-header">{label}</span>:<button className="sheet-header" aria-expanded={open}
          onClick={()=>setExpanded(old=>old.includes(name)?old.filter(n=>n!==name):[...old,name])}>
          {label}<ChevronDown size={17}/></button>}</h2>
        {open&&<table aria-label={name+" practice problems"}><thead><tr>
          <th scope="col">Problem</th><th scope="col">Learn</th><th scope="col">LeetCode</th><th scope="col">Practice</th>
        </tr></thead><tbody>
          {ids.map(id=><Exercise key={id} id={id} solved={solved.has(id)}/>)}
        </tbody></table>}
      </section>;
    })}
  </div>;
}
