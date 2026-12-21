import type {Language} from "../algorithms/languages.ts";

export interface Checkpoint{
  line:number;
  name:string;
  value:string;
  code:string;
}
type Point=Omit<Checkpoint,"value">;
const cap=240;

// Probes are used ONLY in an optional second run of the solution in the
// language worker. Never infer a student's branch from the reference trace.
// Record simple single-line guards and updates, not arbitrary expressions.
export function probeCode(lang:Language,code:string,tag:string){
  if(!/^[\w-]+$/.test(tag))throw Error("Invalid replay identifier.");
  const points:Point[]=[];
  const marker="@"+tag+":";
  const prefix={
    java:'static int ubCount=0;\nstatic boolean ubTest(int n, boolean v){ if(ubCount++<'+cap+')System.out.println("\\n'+marker+'"+n+"="+v); return v; }\nstatic void ubValue(int n, long v){ if(ubCount++<'+cap+')System.out.println("\\n'+marker+'"+n+"="+v); }',
    python:'ubCount=0\ndef ubValue(i, v):\n    global ubCount\n    if ubCount < '+cap+' and type(v) in (int, bool):\n        print("\\n'+marker+'" + str(i) + "=" + str(v))\n        ubCount += 1\ndef ubTest(i,v):\n    b=bool(v)\n    ubValue(i,b)\n    return b',
    javascript:'let ubCount=0;\nfunction ubValue(i,v){if(ubCount < '+cap+' && (typeof v==="number" || typeof v==="boolean")){console.log("\\n'+marker+'"+i+"="+v);ubCount++;}}\nfunction ubTest(i,v){ubValue(i,!!v);return !!v;}',
    cpp:'int ubCount=0;\nvoid ubValue(int i,long long v){if(ubCount++<'+cap+')std::cout<<"\\n'+marker+'"<<i<<"="<<v<<"\\n";}\nbool ubTest(int i,bool v){if(ubCount++<'+cap+')std::cout<<"\\n'+marker+'"<<i<<"="<<(v?"true":"false")<<"\\n";return v;}'
  }[lang];
  const python=lang==="python";
  const numbers=new Set<string>();
  const lines=code.split("\n");
  const instrumented=lines.map((raw,index)=>{
    const body=raw.trim(),pad=raw.slice(0,raw.length-raw.trimStart().length);
    const add=(name:string)=>points.push({line:index+1,name,code:body});
    // Keep short-circuit expressions intact. A condition is evaluated once.
    const guard=python?/^(if|while|elif)\s+(.+):$/.exec(body):/^(if|while|else if)\s*\((.*)\)(\s*\{?)$/.exec(body);
    if(guard&&!/[;{}]/.test(guard[2])){
      const call="ubTest("+add(guard[1])+", ("+guard[2]+"))";
      return pad+guard[1]+(python?" "+call+":":" ("+call+")"+guard[3]);
    }
    const loop=!python&&/^for\s*\(([^;]*);([^;]+);([^;]*)\)(\s*\{?)$/.exec(body);
    if(loop&&loop[2].trim())return pad+"for ("+loop[1]+"; ubTest("+add("for")+", ("+loop[2]+"));"+loop[3]+")"+loop[4];
    // Primitive assignments only. Do not read a field, subscript or call twice.
    if(!python){
      const params=body.matchAll(/\b(?:long long|long|int|short)\s+(\w+)\s*(?=[,)])/g);
      for(const match of params)numbers.add(match[1]);
    }
    const assignment=/^(?:(int|long long|long|short|let|var|const)\s+)?([a-zA-Z_]\w*)\s*(?:[+*/%-]?=|\/\/=)(?!=)([^;{}]+);?$/.exec(body);
    if(!assignment||(!python&&!body.endsWith(";"))||assignment[3].includes(","))return raw;
    const [,decl,name]=assignment;
    if(decl)numbers.add(name);
    if(!python&&lang!=="javascript"&&!numbers.has(name))return raw;
    const log="ubValue("+add(name)+", "+name+")";
    if(python)return raw+"; "+log;
    // An unbraced conditional must still control the entire statement.
    return decl?raw+" "+log+";":pad+"{ "+body+" "+log+"; }";
  });
  return {source:prefix+"\n"+instrumented.join("\n"),points,marker};
}

export function readCheckpoints(plan:ReturnType<typeof probeCode>,logs:string){
  const frames:Checkpoint[]=[];
  for(const line of logs.split(/\r?\n/)){
    if(!line.startsWith(plan.marker))continue;
    const match=/^(\d+)=(true|false|-?\d+)$/.exec(line.slice(plan.marker.length).toLowerCase());
    if(!match)continue;
    const point=plan.points[Number(match[1])-1];
    if(point)frames.push({...point,value:match[2]});
    if(frames.length===cap)break;
  }
  return {frames,capped:frames.length===cap};
}

export function firstCheckpointDifference(a:Checkpoint[],b:Checkpoint[]){
  for(let i=0;i<Math.max(a.length,b.length);i++){
    if(a[i]?.name!==b[i]?.name||a[i]?.value!==b[i]?.value)return i;
  }
  return -1;
}
