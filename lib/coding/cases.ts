import {getAlgorithm} from "../algorithms/index.ts";
import {parseLessonInput} from "../algorithms/foundations.ts";
import {parseParameter} from "../algorithms/trace.ts";
import {displayInput,matrixProblems,scalarProblems,sortedProblems,textProblems,windowProblems,type ModelId} from "../algorithms/topics.ts";

export type Input = {array:readonly number[];parameter?:number};
export type Case = Input & {label:string;expected:unknown;detail:string};
const pair=(array:readonly number[],parameter?:number):Input=>({array,parameter});
const many=(...values:number[])=>values.map(v=>pair([v]));

// Additional cases exercise common misconceptions, including boundaries and
// repeated values. These are for self-study. All grading runs on the device.
function extra(id:ModelId):Input[]{
  if(id==="gcd"||id==="lcm")return [[7,7],[1,35],[6,30],[35,6],[1000000,999999],[97,101]].map(a=>pair(a));
  if(id==="factorial"||id==="fibonacci")return many(0,1,2,3,7,9,12);
  if(id==="power-two-n")return many(0,1,3,10,17,30);
  if(id==="test-bit"||id==="toggle-bit")return [pair([0],0),pair([1],0),pair([32768],15),pair([65535],14),pair([9],1),pair([0],15)];
  if(id==="is-prime")return many(0,1,2,3,4,9,97,121,997);
  if(id==="digit-sum"||id==="number-palindrome")return many(0,1,10,11,1001,10020,12321,999999,1000000);
  if(scalarProblems.has(id))return many(0,1,2,7,8,1025,32768,65535);
  if(textProblems.has(id)){
    const values=["balanced-parentheses","minimum-add"].includes(id)
      ?["","(",")",")(","()()","(()())","())(()","((((("]
      :["","x","  ","Aa"," a b  ","aAeeA","baab",'a"b\\a',"WHY?", "abccba", "a long word "];
    return values.map(s=>pair(parseLessonInput(id,s)));
  }
  if(matrixProblems.has(id)){
    const inputs=[pair([-7],1),pair([1,0,0,-1],2),pair([2,2,3,4,7,5,4,6,0],3),pair(Array.from({length:16},(_,i)=>i-8),4)];
    return id==="diagonal-sum"||id==="rotate-image"?inputs:[...inputs,pair([0,1,2],1),pair([4,5,6],3),pair([3,-5,7,3,2,-2],2)];
  }
  if(windowProblems.has(id))return [pair([-7],1),pair([-5,-7,-2,-8],2),pair([3,4,0],3),pair([2,-1,6,0,-6],1),pair([1,0,0,10],2),pair([2147483647,7,-5,1],2)];
  if(id==="shortest-window")return [pair([],1),pair([3],3),pair([2,4],7),pair([1,1,1,8],8),pair([1,2,3,4],6),pair([9,1,2,3,7],10)];
  if(id==="flip-ones")return [pair([],0),pair([0],1),pair([1,0,1],0),pair([0,0,0],2),pair([1,0,1,0,0,1,1],1),pair([0,0,1],3)];
  if(id==="sort-colors"||id==="consecutive-ones"){
    const rows=[[],[1],[0,0],[1,1,1],[1,0,1,1],[0,1,0,1,1,0,1]];
    if(id==="sort-colors")rows.push([2,2,0,1,0,1],[2,2,2]);
    return rows.map(a=>pair(a));
  }
  if(id==="stock-profit"||id==="water-container")return [[],[4],[1,1],[8,4,2],[1,2,10,0,9],[0,0,0],[4,1,4,3],[2147483647,0,2147483647]].map(a=>pair(a));
  if(id==="recent-calls")return [[],[0],[1,3001,3002],[0,1,2,3000,3001,6002],[5,9005,18005],[3,5,6]].map(a=>pair(a));
  if(id==="ticket-time")return [pair([1],0),pair([3],0),pair([4,1,2],1),pair([2,2,2],2),pair([1,4,1],1),pair([5,3,2,9],0)];
  if(id==="last-remaining"||id==="rotate-queue")return [pair([5],9),pair([1,2,3],1),pair([-2,0,7,1],4),pair([5,6,7],11),pair([9,8,7,6],2),...(id==="rotate-queue"?[pair([],1),pair([4,6],0)]:[])];
  if(sortedProblems.has(id))return [pair([],0),pair([0],0),pair([1],-2),pair([2,4,9],10),pair([-7,0,1,9],-7),pair([2,2,2,3,7],2),pair([-2,0,3,5],3),pair([2,2,3,5],4)];
  if(getAlgorithm(id)!.parameterLabel)return [pair([],2),pair([2],2),pair([1,2,1,1],1),pair([-2,1,0,-2,4],-2),pair([1,3,2,2],4),pair([0,0,0],0),pair([4,5,4,-1,3],9),pair([8,5,8],2)];
  const rows=[[5],[-6,-2,-3],[1,1,1],[3,0,-1,0,2,-2,3],[4,4,2,2],[0,-1,-1,0],[5,4,3,2,1],[2147483647,1,-1],[3,-2,7,0,8,-9]];
  if(!["array-maximum","max-subarray","list-middle"].includes(id))rows.unshift([]);
  return rows.map(a=>pair(a));
}

const booleanResults = new Set(["number-palindrome","is-prime","two-pointers","string","list-palindrome","balanced-parentheses","power-of-two"]);
export function makeCase(id:ModelId,{array,parameter}:Input,label:string):Case{
  const result=getAlgorithm(id)!.run(array,parameter).steps.at(-1)!.result!;
  if(result.kind==="error"||result.kind==="limit")throw Error(result.detail);
  let expected:unknown=result.value;
  if(booleanResults.has(id)||id==="hash-table")expected=JSON.parse(String(expected));
  if(id==="remove-element")expected=[result.value,array.filter(n=>n!==parameter)];
  return {array,parameter,label,expected,detail:result.detail};
}
export function testCases(id:ModelId):Case[]{
  const seen=new Set<string>();
  const cases:Case[]=[];
  const presets=getAlgorithm(id)!.presets;
  for(const item of [...presets,...extra(id)]){
    const key=JSON.stringify([item.array,item.parameter]);
    if(seen.has(key))continue;
    seen.add(key);
    cases.push(makeCase(id,item,cases.length<2?"Example "+(cases.length+1):"Test "+(cases.length+1)));
  }
  return cases;
}
export function customCase(id:ModelId,raw:string,param:string):Case{
  const label=getAlgorithm(id)!.parameterLabel;
  return makeCase(id,pair(parseLessonInput(id,raw),label?parseParameter(param,label):undefined),"Custom input");
}
export function inputText(id:ModelId,{array,parameter}:Input){
  const label=getAlgorithm(id)!.parameterLabel;
  return displayInput(id,array)+(label?" · "+label+" = "+parameter:"");
}
export function outputText(id:ModelId,value:unknown){
  if(id==="remove-element"&&Array.isArray(value))return String(value[0])+" · kept prefix "+JSON.stringify(value[1]);
  return JSON.stringify(value)??"No return value";
}
export function matches(id:ModelId,test:Case,actual:unknown){
  if(id==="binary-search"&&test.expected!==-1)return typeof actual==="number"&&Number.isInteger(actual)&&test.array[actual]===test.parameter;
  if(id==="hash-table"){
    if(!actual||typeof actual!=="object"||Array.isArray(actual))return false;
    const ordered=(v:object)=>JSON.stringify(Object.entries(v).sort(([a],[b])=>Number(a)-Number(b)));
    return ordered(actual)===ordered(test.expected as object);
  }
  return JSON.stringify(test.expected)===JSON.stringify(actual);
}
