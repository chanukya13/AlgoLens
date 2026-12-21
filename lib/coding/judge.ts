import type {Language} from "../algorithms/languages.ts";
import {listProblems,scalarProblems,textProblems,type ModelId} from "../algorithms/topics.ts";
import {matches,type Case,type Input} from "./cases.ts";
import {signature} from "./starters.ts";

const nodeOutput=(id:ModelId)=>id==="linked-list"||id==="remove-list-value";
const stringOutput=(id:ModelId)=>["reverse-string","reverse-vowels","adjacent-pairs"].includes(id);
function invocation(id:ModelId,lang:Language,item:Input,standalone=false){
  const fn=signature(id,lang).name;
  const args=[listProblems.has(id)?"head":"a"];
  if(item.parameter!==undefined)args.push(String(item.parameter));
  if(id==="recursive-count"||id==="recursion")args.push("0");
  const instance={java:"new Solution().",cpp:"Solution().",python:"Solution().",javascript:""};
  return (standalone?"":instance[lang])+fn+"("+args.join(", ")+")";
}
function literal(id:ModelId,{array}:Input){
  if(textProblems.has(id))return JSON.stringify(String.fromCharCode(...array));
  if(scalarProblems.has(id))return String(array[0]);
  return JSON.stringify(array);
}
function python(id:ModelId,item:Case,tag:string,lesson=false){
  const lines=["a = "+literal(id,item)];
  if(listProblems.has(id))lines.push("head = None","original = []","for v in reversed(a):","    head = Node(v, head)","    original.append(head)");
  lines.push("answer = "+invocation(id,"python",item,lesson));
  if(nodeOutput(id))lines.push("node, answer = answer, []","while node is not None:",
    "    if len(answer) >= len(a): raise ValueError('Cycle or extra node in the returned list')",
    ...(id==="linked-list"?["    if node is not original[len(answer)]: raise ValueError('Reverse the existing links and return the new head')"]:[]),
    "    answer.append(node.value)","    node = node.next");
  if(id==="bubble-sort")lines.push("answer = a");
  if(id==="remove-element")lines.push("answer = [answer, a[:answer]]");
  lines.push('print("\\n'+tag+'" + _json.dumps(answer, allow_nan=False))');
  return lines.join("\n");
}
function javascript(id:ModelId,item:Case,tag:string){
  const lines=["{","const a = "+literal(id,item)+";"];
  if(listProblems.has(id)) lines.push("let head = null; const original = []; for (let i=a.length-1;i>=0;i--) { head=new Node(a[i],head); original.push(head); }");
  lines.push("let answer = "+invocation(id,"javascript",item)+";");
  if(nodeOutput(id))lines.push("let node=answer; answer=[]; while(node!==null){",
    "if(!node||answer.length>=a.length)throw Error('Invalid node or cycle in the returned list');",
    id==="linked-list"?"if (node!==original[answer.length]) throw Error('Reverse the existing links and return the new head');":"",
    "answer.push(node.value);node=node.next;}");
  if(id==="bubble-sort")lines.push("answer = a;");
  if(id==="remove-element")lines.push("answer = [answer,a.slice(0,answer)];");
  if(id==="hash-table")lines.push("if(answer instanceof Map)answer=Object.fromEntries(answer);");
  lines.push('console.log("\\n'+tag+'" + JSON.stringify(answer));',"}");
  return lines.join("\n");
}
function java(id:ModelId,item:Case,tag:string,lesson=false){
  const init=scalarProblems.has(id)?"int a = "+literal(id,item):textProblems.has(id)?"String a = "+literal(id,item):"int[] a = {"+item.array.join(",")+"}";
  const lines=["{",init+";"];
  if(listProblems.has(id))lines.push("Node head = null; Node[] original=new Node[a.length]; for(int i=a.length-1;i>=0;i--){Node n = "+(lesson?"new Node(); n.value=a[i];":"new Node(a[i]);")+" n.next=head; original[i]=head=n;}");
  const call=invocation(id,"java",item);
  const resultType=signature(id,"java").header.split(" "+signature(id,"java").name+"(")[0].replace(/^public /,"");
  lines.push(id==="bubble-sort"?call+"; int[] answer=a;":resultType+" answer = "+call+";");
  let out="answer";
  if(nodeOutput(id)){
    lines.push('java.util.List<Integer> values=new java.util.ArrayList<>(); while(answer!=null){if(values.size()>=a.length)throw new IllegalArgumentException("Cycle or extra node in the returned list");',
      id==="linked-list"?'if(answer!=original[a.length-1-values.size()])throw new IllegalArgumentException("Reverse the existing links and return the new head");':"",
      "values.add(answer.value); answer=answer.next;}");
    out="values";
  }else if(id==="remove-element") {
    out='"["+answer+","+java.util.Arrays.toString(java.util.Arrays.copyOf(a, Math.max(0,Math.min(answer,a.length))))+"]"';
  }else if(id==="hash-table"){
    lines.push('StringBuilder map=new StringBuilder("{"); for(Integer key:answer.keySet()){if(map.length()>1)map.append(",");map.append((char)34).append(key).append((char)34).append(":").append(answer.get(key));}map.append("}");');
    out="map.toString()";
  }else if(stringOutput(id)){
    lines.push('StringBuilder quoted=new StringBuilder();quoted.append((char)34);for(char ch:answer.toCharArray()){if(ch==34||ch==92)quoted.append((char)92);quoted.append(ch);}quoted.append((char)34);');
    out="quoted.toString()";
  }else if(resultType.endsWith("[]")||id==="bubble-sort")out="java.util.Arrays.toString(answer)";
  lines.push('System.out.println("\\n'+tag+'"+('+out+'));',"}");
  return lines.join("\n");
}
function cpp(id:ModelId,item:Case,tag:string,lesson=false){
  const init=scalarProblems.has(id)?"int a = "+literal(id,item):textProblems.has(id)?"std::string a = "+literal(id,item):"std::vector<int> a = {"+item.array.join(",")+"}";
  const lines=["{",init+";"];
  if(listProblems.has(id))lines.push("std::vector<Node> original(a.size()); Node* head = nullptr; for(int i=(int)a.size()-1;i>=0;--i){ original[i].value=a[i]; original[i].next=head; head=&original[i]; }");
  const call=invocation(id,"cpp",item,lesson);
  lines.push(id==="bubble-sort"?call+"; auto &answer=a;":"auto answer = "+call+";");
  if(nodeOutput(id))lines.push('std::vector<int> values; while(answer){ if(values.size()>=a.size()){std::cerr<<"Cycle or extra node in the returned list";return 1;}',
    id==="linked-list"?'if(answer!=&original[a.size()-1-values.size()]){std::cerr<<"Reverse the existing links and return the new head";return 1;}':"",
    "values.push_back(answer->value);answer=answer->next;}");
  lines.push('std::cout<<"\\n'+tag+'" << std::boolalpha << std::dec;');
  if(id==="hash-table")lines.push("std::cout<<'{';bool first=true;for(auto p:answer){if(!first) std::cout<<',';first=false;std::cout<<char(34)<<p.first<<char(34)<<':'<<p.second;}std::cout<<'}';");
  else if(stringOutput(id))lines.push("std::cout<<char(34);for(char c:answer){if(c==34||c==92)std::cout<<char(92);std::cout<<c;}std::cout<<char(34);");
  else if(id==="remove-element")lines.push('std::cout<<"["<<answer<<",[";for(int i=0;i<answer&&i<(int)a.size();i++){if(i)std::cout<<",";std::cout<<a[i];}std::cout<<"]]";');
  else if(Array.isArray(item.expected)){
    lines.push("std::cout<<'['; bool first=true;for(auto v:"+(nodeOutput(id)?"values":"answer")+"){if(!first)std::cout<<',';first=false;std::cout<<v;}std::cout<<']';");
  }else lines.push("std::cout<<answer;");
  lines.push("std::cout<<std::endl;","}");
  return lines.join("\n");
}

// One compilation per attempt. No expected values are included in the program.
// Nonce-tagged records keep student println/log output separate from returns.
export function buildProgram(id:ModelId,lang:Language,source:string,cases:Case[],nonce:string,style:"practice"|"lesson"="practice"){
  if(!/^[a-zA-Z0-9-]+$/.test(nonce))throw Error("Invalid run identifier.");
  // Lesson snippets use free functions in Python and C++, and some Java
  // examples declare their own nested Node type inside the solution class.
  const body=cases.map((item,index)=>({java,cpp,python,javascript})[lang](id,item,"@"+nonce+"."+index+"=",style==="lesson")).join("\n");
  const driver={
    java:"class Main"+(style==="lesson"?" extends Solution":"")+" {\n public static void main(String[] args) throws Exception {\n"+body+"\n }\n}",
    cpp:"#include <iostream>\n#include <vector>\nint main(){\n"+body+"\nreturn 0;\n}",
    python:"import json as _json\n"+body,
    javascript:body
  }[lang];
  return source+"\n\n"+driver+"\n";
}
export type Verdict = ReturnType<typeof grade>;
export function grade(id:ModelId,cases:Case[],stdout:string,nonce:string){
  const records=new Map<number,string>(),logs:string[]=[];
  for(const line of stdout.split(/\r?\n/)){
    const prefix="@"+nonce+".";
    if(!line.startsWith(prefix)){logs.push(line);continue;}
    const split=line.indexOf("="),index=Number(line.slice(prefix.length,split));
    if(split<0||records.has(index)||!Number.isInteger(index)||index<0||index>=cases.length)throw Error("Unexpected test output. Check your print statements.");
    records.set(index,line.slice(split+1));
  }
  const checks=cases.map((test,index)=>{
    const raw=records.get(index);
    let actual:unknown;
    try{actual=JSON.parse(raw??"");}catch{actual=undefined;}
    return {test,actual,passed:actual!==undefined&&matches(id,test,actual)};
  });
  const passed=checks.filter(c=>c.passed).length;
  return {checks,passed,accepted:passed===cases.length&&passed>0,logs:logs.join("\n").trim()};
}
