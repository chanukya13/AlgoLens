import {flowForStep} from "../algorithms/structure-flow.ts";
import {displayResult} from "../algorithms/topics.ts";
import type {CodeLine,Trace,TraceStep} from "../algorithms/types.ts";
import type {Grade,Question} from "./models.ts";

const words:Record<string,string>={
  "===":"equals","==":"equals","=":"equals","!==":"does not equal","!=":"does not equal","≠":"does not equal",
  "<=":"is less than or equal to","≤":"is less than or equal to",">=":"is greater than or equal to","≥":"is greater than or equal to",
  "<":"is less than",">":"is greater than","%":"modulo","÷":"divided by","/":"divided by","//":"divided by",
  "×":"times","*":"times","+":"plus","−":"minus","-":"minus","&&":"and","||":"or","!":"not",
  "→":"then","↔":"swaps with","^":"xor","&":"bitwise and","|":"bitwise or",">>":"shifted right by","<<":"shifted left by"
};

// Give operators names even when the device voice normally skips punctuation.
export function spokenMath(text:string){
  return text.replace(/\b([a-zA-Z]+)\[([^\]]+)\]/g,"$1 at index $2")
    .replace(/\bfloor\((.*)\)/g,"round down $1")
    .replace(/([a-z])([A-Z])/g,"$1 $2")
    .replace(/([a-zA-Z])-([a-zA-Z])/g,"$1 $2")
    .replace(/===|!==|==|!=|<=|>=|&&|\|\||\/\/|>>|<<|[<>≤≥≠=%÷/×*+−!→↔^&|-]/g,s=>" "+words[s]+" ")
    .replace(/[(){}[\]]/g," ").replace(/\s+/g," ").trim();
}

function sentence(text:string){
  const clean=spokenMath(text);
  return !clean||/[.!?]$/.test(clean)?clean:clean+".";
}

export function describeStep(trace:Trace,step:TraceStep,source:readonly CodeLine[],changedLine=false){
  if(step.result){
    const {label,detail,value,kind}=step.result;
    if(kind==="limit"||kind==="error")return sentence(label)+" "+sentence(detail);
    return sentence(label+". "+displayResult(trace.algorithm,value))+" "+sentence(detail);
  }
  const {expression,evaluation,decision,division}=flowForStep(trace,step,source,changedLine);
  const formula=sentence(expression)+(evaluation&&evaluation!==expression?" "+sentence(evaluation):"");
  if(decision){
    const branch=decision.value?decision.yes:decision.no;
    const test=expression.includes("%")&&evaluation
      ?sentence(expression)+" Check if "+sentence(evaluation)
      :decision.keyword+" "+sentence(expression);
    return test+" "+(decision.value?"True. ":"False. ")+sentence(branch)+" "+sentence(step.reasoning);
  }
  const remainder=division?" Keep "+division.quotient+" and drop the remainder "+division.remainder+".":"";
  const action=sentence(step.action);
  return (action===formula?"":action+" ")+formula+remainder+" "+sentence(step.reasoning);
}

// Never reveal a future calculation or its answer while waiting for a prediction.
export function describePrediction(question:Question,feedback:Grade|"skipped"|null){
  if(feedback==="skipped")return "Prediction skipped. Continue to see the next step.";
  if(feedback)return (feedback.correct?"Correct prediction. ":"Incorrect prediction. ")+"The expected answer is "+
    sentence(feedback.answer)+" "+sentence(feedback.explanation);
  return "Predict the next step. "+sentence(question.prompt)+(question.options??[]).map((o,i)=>" Option "+(i+1)+". "+sentence(o.label)).join("");
}

export function compareSpeech(left:string,right:string){
  if(left===right)return "Both runs. "+left;
  return [left&&"Original. "+left,right&&"Modified. "+right].filter(Boolean).join(" ");
}
