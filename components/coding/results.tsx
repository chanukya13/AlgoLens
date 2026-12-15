import {useState} from "react";
import {CircleCheck,CircleX,LoaderCircle,Terminal} from "lucide-react";
import type {ModelId} from "@/lib/algorithms/topics";
import {inputText,outputText,type Case} from "@/lib/coding/cases";
import type {Verdict} from "@/lib/coding/judge";

export type Report={error?:string;stdout?:string;warning?:string;verdict?:Verdict;submitted?:boolean};
export function CaseData({id,item,actual,showActual}:{id:ModelId;item:Case;actual?:unknown;showActual?:boolean}){
  return <dl className="case-data">
    <dt>Input</dt><dd>{inputText(id,item)}</dd>
    {showActual&&<><dt>Your output</dt><dd>{outputText(id,actual)}</dd></>}
    <dt>Expected</dt><dd>{outputText(id,item.expected)}</dd>
  </dl>;
}
function Checks({id,verdict:v,submitted}:{id:ModelId;verdict:Verdict;submitted?:boolean}){
  const [index,setIndex]=useState(()=>Math.max(0,v.checks.findIndex(c=>!c.passed)));
  const item=v.checks[index]??v.checks[0];
  const title=v.accepted?(submitted?"Accepted":item.test.label==="Custom input"?"Custom case passed":"Examples passed"):"Wrong answer";
  return <>
    <div role="status" className={"verdict "+(v.accepted?"correct":"incorrect")}>
      {v.accepted?<CircleCheck size={18}/>:<CircleX size={18}/>}{title}
      <span>{v.passed} / {v.checks.length} passed</span>
    </div>
    {v.checks.length>1&&<div className="case-list">{v.checks.map((c,i)=><button key={i} aria-pressed={i===index} onClick={()=>setIndex(i)} aria-label={c.test.label+(c.passed?" passed":" failed")} data-pass={c.passed}>
      {c.passed?<CircleCheck size={14}/>:<CircleX size={14}/>} {i+1}
    </button>)}</div>}
    <CaseData id={id} item={item.test} showActual actual={item.actual}/>
      {!item.passed&&<p>{item.actual===undefined?"Check the return value and keep the starter method name.":item.test.detail}</p>}
      {v.accepted&&!submitted&&<p>Submit to check the full test set.</p>}
  </>;
}
export function Results({id,report,phase}:{id?:ModelId;report:Report|null;phase:string}){
  if(phase)return <div className="running-label" role="status"><LoaderCircle className="animate-spin" size={18}/><div>{phase}<p>First use downloads the runtime. Your code stays in this browser.</p></div></div>;
  if(!report)return <div className="console-placeholder"><Terminal size={21}/><p>{id?"Run examples or a custom case to check your code.":"Run your program to see its output here."}</p></div>;
  return <>
    {report.error?<><div className="verdict incorrect" role="alert"><CircleX size={17}/>Couldn’t complete this run</div><pre>{report.error}</pre></>:
      id&&report.verdict?<Checks id={id} verdict={report.verdict} submitted={report.submitted}/>:
      <div className="verdict correct" role="status"><CircleCheck size={17}/>Program finished</div>}
    {report.stdout?<>{id&&<h3>Console output</h3>}<pre>{report.stdout}</pre></>:!id&&!report.error&&<p>No output. Add a print statement to display a value.</p>}
    {report.warning&&<pre>{report.warning}</pre>}
  </>;
}
