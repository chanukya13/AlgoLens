import {assertArray,assertInteger,codeLines,traceBuilder} from "../trace.ts";
import type {AlgorithmId,AlgorithmDefinition,ExerciseId,Highlight,TraceStep,Value,Preset,Result,Range} from "../types.ts";
import type {Language} from "../languages.ts";
import type {ConceptId} from "../../learning/models.ts";
import {topicFor,sortedProblems,textProblems,scalarProblems,listProblems,matrixProblems,windowProblems} from "../topics.ts";

// One row is one source line. Trace events refer to stable semantic keys, never line offsets.
export type Row={id:string;java:string;python:string;cpp:string;javascript:string};
export const row=(id:string,java:string,python:string,cpp=java,javascript=java):Row=>({id,java,python,cpp,javascript});
export const stmt=(id:string,java:string,python=java,cpp=java,javascript=java)=>row(id,java+";",python,cpp+";",javascript+";");
export const close=(id="end")=>row(id,"}","");
export const ret=(value:string,id="done",py=value,cpp=value,js=value)=>stmt(id,"return "+value,"return "+py,"return "+cpp,"return "+js);
export const assign=(id:string,key:string,expression:string,type="int")=>stmt(id,type+" "+key+" = "+expression,key+" = "+expression,(type==="long"?"long long":type)+" "+key+" = "+expression,"let "+key+" = "+expression);
export const branch=(id:string,test:string,py=test,cpp=test,js=test)=>row(id,"if ("+test+") {","if "+py+":","if ("+cpp+") {","if ("+js+") {");
export const loop=(id:string,test:string,py=test,cpp=test,js=test)=>row(id,"while ("+test+") {","while "+py+":","while ("+cpp+") {","while ("+js+") {");
export const times=(id:string,i:string,start:string,end:string)=>row(id,
 "for (int "+i+" = "+start+"; "+i+" < "+end+"; "+i+"++) {",
 "for "+i+" in range("+start+", "+end+"):",
 "for (int "+i+" = "+start+"; "+i+" < "+end+"; "+i+"++) {",
 "for (let "+i+" = "+start+"; "+i+" < "+end+"; "+i+"++) {");
export const length=stmt("length","int n = a.length","n = len(a)","int n = (int)a.size()","const n = a.length");
export const stringLength=stmt("length","int n = s.length()","n = len(s)","int n = (int)s.size()","const n = s.length");
export function fn(name:string,output:string,params="int[] a"){
 const cpp=(s:string)=>s.replaceAll("long[]","vector<long long>").replaceAll("int[]","vector<int>").replaceAll("boolean","bool").replaceAll("String","string").replaceAll("Node ","Node* ").replace(/^long$/,"long long").replace(/^Node$/,"Node*");
 const args=params.split(", ").map(p=>p.split(" ").at(-1)).join(", ");
 return row("signature","static "+output+" "+name+"("+params+") {","def "+name+"("+args+"):",
   cpp(output)+" "+name+"("+cpp(params).replaceAll("vector<int> a","const vector<int>& a").replaceAll("string s","const string& s")+") {","function "+name+"("+args+") {");
}
export const sample=(label:string,values:number[]|string,parameter?:number):Preset=>({label,array:typeof values==="string"?Array.from(values,c=>c.charCodeAt(0)):values,parameter});
export const sequence=(label:string,values:readonly (number|string)[],kind:"table"|"stack"|"queue"|"sequence"="sequence",keys?:readonly string[]):TraceStep["structure"]=>({kind,label,items:values.map((value,i)=>({label:keys?.[i]??(kind==="stack"&&i===values.length-1?"top":kind==="queue"&&i===0?"front":String(i)),value}))});
export function nodeLinks(a:readonly number[]):TraceStep["structure"]{
 return {kind:"list",label:"Linked nodes · head at node 0",items:a.map((value,i)=>({label:"node "+i,value,next:i+1===a.length?"null":"node "+(i+1)}))};
}
export type Fault={label:string;line:string;explanation:string;change:(code:string,lang:Language)=>string};
export const fault=(label:string,line:string,from:string,to:string,explanation:string):Fault=>({label,line,explanation,change:s=>s.replace(from,to)});
export type ExerciseSpec={
 id:ExerciseId;name:string;description:string;constraints:string[];returns:string;
 intuition:string;time:string;space:string;complexityNote:string;parameterLabel?:string;
 presets:Preset[];concept:ConceptId;rows:Row[];bug:Fault;difficulty?:"Beginner"|"Intermediate";
 technique:string;alternatives:[string,string];prerequisites?:string[];
};
type Variables=Record<string,Value>;
export type Frame={
 work?:TraceStep["work"]; buffers?:TraceStep["buffers"];
 at?:Record<string,number>;mark?:number[];kind?:Highlight["kind"];range?:Range;structure?:TraceStep["structure"];
 question?:[string,number];tree?:number[];bits?:TraceStep["bits"];result?:Result;extra?:Highlight[];
};
export type Emit=(line:string,action:string,why:string,vars:Variables,frame?:Frame)=>void;
export type Finish=(value:Result["value"],detail:string,vars:Variables,frame?:Frame,line?:string)=>void;
type Run=(a:number[],parameter:number,bug:boolean,emit:Emit,finish:Finish)=>void;

type SourceSpec={id:AlgorithmId;rows:Row[];bug?:Fault};
type TraceSpec={id:AlgorithmId;parameterLabel?:string;concept:ConceptId;intuition:string;bug?:Fault};
export function source(spec:SourceSpec,lang:Language,mutated=false){
 let depth=0;
 const lines:[string,string][]=[];
 // Include definitions required by the standalone C++ examples. Java methods belong in a class.
 if(lang==="cpp"){
  const headers:Record<string,RegExp>={vector:/vector</,algorithm:/\b(min|max|sort|reverse)\(/,string:/\bstring\b/,deque:/deque</,unordered_set:/unordered_set</,unordered_map:/unordered_map</,utility:/swap\(/};
  for(const [header,test] of Object.entries(headers)){
   if(spec.rows.some(r=>test.test(r.cpp)))lines.push(["use-"+header,"#include <"+header+">"]);
  }
  lines.push(["using","using namespace std;"]);
 }
 if(listProblems.has(spec.id)){
  lines.push(["node",lang==="cpp"?"struct Node { int value; Node* next; };":lang==="java"?"static class Node { int value; Node next; }":lang==="python"?"# Each node has value and next fields.":"// Each node has value and next fields."]);
 }
 if(lang==="java"&&spec.rows.some(r=>/Hash|Deque|Arrays|List</.test(r.java)))lines.push(["imports","// Import java.util.* before the enclosing class."]);
 for(const r of spec.rows){
  if(r.java==="}")depth--;
  const text=r[lang];
  if(text)lines.push([r.id,"    ".repeat(depth)+(mutated&&spec.bug&&spec.bug.line===r.id?spec.bug.change(text,lang):text)]);
  if(r.java.endsWith("{"))depth++;
 }
 if(depth!==0)throw new Error("Unbalanced source blocks for "+spec.id);
 return codeLines(lines);
}
export function validate(spec:Pick<TraceSpec,"id"|"parameterLabel">,a:readonly number[],p:number|undefined){
 assertArray(a);
 const id=spec.id,n=a.length;
 if(spec.parameterLabel)assertInteger(p,spec.parameterLabel);
 const parameter=p??0;
 if(textProblems.has(id)&&a.some(v=>v<32||v>126))throw new Error("Enter printable ASCII characters only.");
 if((id==="balanced-parentheses"||id==="minimum-add")&&a.some(v=>v!==40&&v!==41))throw new Error("Use only opening ( and closing ) parentheses.");
 if(sortedProblems.has(id)&&a.some((x,i)=>i>0&&a[i-1]>x))throw new Error("Sort the array in nondecreasing order before running this search.");
 if(["array-maximum","max-subarray","list-middle","last-remaining"].includes(id)&&!n)throw new Error("Enter at least one value for this problem.");
 if(windowProblems.has(id)&&(!n||parameter < 1||parameter > n))throw new Error("Enter at least one value and choose a window size from 1 to the array length.");
 if(id==="rotate-queue"&&(parameter < 0||parameter > 24))throw new Error("Choose between 0 and 24 rotations.");
 if(id==="last-remaining"&&(parameter < 1||parameter > 24))throw new Error("Choose a counting interval from 1 to 24.");
 if(id==="sort-colors"&&a.some(v=>v<0||v>2))throw new Error("Use only the color codes 0, 1 and 2.");
 if((id==="consecutive-ones"||id==="flip-ones")&&a.some(v=>v!==0&&v!==1))throw new Error("Every value must be 0 or 1.");
 if(id==="flip-ones"&&(parameter<0||parameter>n))throw new Error("Choose a flip budget between 0 and the number of entries.");
 if((id==="stock-profit"||id==="water-container")&&a.some(v=>v<0))throw new Error("Enter nonnegative values only.");
 if(id==="shortest-window"&&(parameter<=0||a.some(v=>v<=0)))throw new Error("Enter positive values and a positive target sum.");
 if(id==="recent-calls"&&a.some((v,i)=>v<0||(i>0&&v<=a[i-1])))throw new Error("Enter strictly increasing nonnegative timestamps in milliseconds.");
 if(id==="ticket-time"&&(!n||a.some(v=>v<=0||v>24)||parameter<0||parameter>=n))throw new Error("Use 1 to 24 tickets per person and choose a valid zero-based queue index.");
 if(scalarProblems.has(id)){
  const max=id==="factorial"?12:id==="fibonacci"?12:id==="power-two-n"?30:["digit-sum","number-palindrome","is-prime"].includes(id)?1000000:65535;
  if(n!==1||a[0]<0||a[0]>max)throw new Error("Enter one integer from 0 to "+max+".");
  if((id==="test-bit"||id==="toggle-bit")&&(parameter < 0||parameter > 15))throw new Error("Enter a bit position from 0 to 15, counting from the right.");
 }
 if((id==="gcd"||id==="lcm")&&(n!==2||a.some(v=>v<1||v>1000000)))throw new Error("Enter two positive integers from 1 to 1,000,000, separated by a comma.");
 if(matrixProblems.has(id)){
  if(n===0||parameter < 1||parameter > n||n % parameter !== 0)throw new Error("Enter a nonempty grid with a column count that divides the number of values evenly.");
  if((id==="diagonal-sum"||id==="rotate-image")&&parameter * parameter !== n)throw new Error("Use a square grid. For example, enter 9 values and 3 columns.");
 }
}
export function traceRunner(spec:TraceSpec,implementation:Run){
 return (input:readonly number[],p?:number,bug=false)=>{
  validate(spec,input,p);
  const a=[...input],trace=traceBuilder(spec.id,a,p);
  const emit:Emit=(lineId,action,reasoning,variables,f={})=>{
   const positions=Object.entries(f.at??{});
   const indices=f.mark??positions.map(([,index])=>index).filter(i=>i>=0&&i<a.length);
   trace.add({lineId,array:a,action,reasoning,variables,work:f.work,buffers:f.buffers,
    pointers:positions.map(([name,index],i)=>({name,index,tone:(["teal","amber","blue","purple"] as const)[i%4]})),
    highlights:[...(indices.length?[{indices,kind:f.kind??"active" as const}]:[]),...f.extra??[]],
    ranges:f.range?[f.range]:[],structure:f.structure,gridColumns:matrixProblems.has(spec.id)?p:undefined,
    treeVisited:f.tree?[...f.tree]:undefined,bits:f.bits,
    prediction:f.question?{prompt:f.question[0],answer:f.question[1],concept:spec.concept}:undefined,
    invariant:spec.intuition,result:f.result,terminal:!!f.result});
  };
  const finish:Finish=(value,detail,vars,f={},line="done")=>{
   const why=bug&&spec.bug?"The modified code returned this result. "+spec.bug.explanation:detail;
   emit(line,"Return the result",why,vars,{...f,result:{kind:"completed",value,label:"Output",detail:why}});
  };
  implementation(a,p??0,bug,emit,finish);
  return trace.finish();
 };
}
export function exercise(spec:ExerciseSpec,implementation:Run){
 const run=traceRunner(spec,implementation);
 const definition:AlgorithmDefinition={id:spec.id,name:spec.name,category:topicFor(spec.id).name,difficulty:spec.difficulty??"Beginner",
  description:spec.description,intuition:spec.intuition,prerequisites:spec.prerequisites??["Variables","Loops"],
  time:spec.time,space:spec.space,complexityNote:spec.complexityNote,parameterLabel:spec.parameterLabel,
  inputKind:textProblems.has(spec.id)?"text":undefined,code:source(spec,"java"),presets:spec.presets,run};
 return {spec,definition,run};
}
export type Exercise=ReturnType<typeof exercise>;
