import type { AlgorithmId, CodeLine, Trace } from "../types.ts";
import type { Language } from "../languages.ts";
import { row,stmt,fn,ret,close,branch,times,length,sequence, type Row, type Emit, type Finish } from "../exercises/kit.ts";
export * from "../exercises/kit.ts";

export type Tier="Brute force"|"Better"|"Optimal"|"Baseline"|"Alternative"|"Optimal time"|"Optimal space";
export type Costs={time:string;timeWhy:string;space:string;spaceWhy:string};
export type Profile=Costs & {tier:Tier; title:string;idea:string};
export type Approach=Profile & {
 key:string;
 run:(input:readonly number[],parameter?:number)=>Trace;
 source:(language:Language)=>readonly CodeLine[];
};
type Run=(a:number[],k:number,step:Emit,finish:Finish)=>void;
export type Method=Profile & ({rows:Row[];play:Run}|{reuse:AlgorithmId});
export const method=(tier:Tier,title:string,idea:string,time:string,timeWhy:string,space:string,spaceWhy:string,rows:Row[],play:Run):Method=>(
 {tier,title,idea,time,timeWhy,space,spaceWhy,rows,play}
);
export const reuse=(reuse:AlgorithmId,tier:Tier,title:string,idea:string,time:string,timeWhy:string,space:string,spaceWhy:string):Method=>(
 {reuse,tier,title,idea,time,timeWhy,space,spaceWhy}
);
export const mutable=(name:string)=>row("signature","static int[] "+name+"(int[] a) {","def "+name+"(a):","vector<int>& "+name+"(vector<int>& a) {","function "+name+"(a) {");
export function buffer(id:string,key:string,n:string,wide=false,initial="0"){
 const java=wide?"long":"int",cpp=wide?"long long":"int";
 return stmt(id,java+"[] "+key+" = new "+java+"["+n+"]"+(initial==="0"?"":"; Arrays.fill("+key+", "+initial+")"),
  key+" = ["+initial+"] * ("+n+")","vector<"+cpp+"> "+key+"("+n+", "+initial+")","const "+key+" = Array("+n+").fill("+initial+")");
}
export const swap=(x:string,y:string)=>stmt("swap","int t = "+x+"; "+x+" = "+y+"; "+y+" = t",x+", "+y+" = "+y+", "+x,"swap("+x+", "+y+")","["+x+", "+y+"] = ["+y+", "+x+"]");
export const boolReturn=(yes:boolean,id="done")=>ret(String(yes),id,yes?"True":"False");
export const plus=(x:string,y:string)=>["(long) "+x+" + "+y,x+" + "+y,"(long long) "+x+" + "+y,x+" + "+y] as const;
export function seek(id:"binary-search"|"first-occurrence"|"upper-bound"){
 const upper=id==="upper-bound";
 return method("Brute force","Linear scan",upper?"Walk from the left until a value exceeds the target.":"Check elements from the left until the target appears.",
 "O(n)","A missing target can require all n comparisons.","O(1)","One index moves through the original array.",
 [fn("scan","int","int[] a, int target"),length,times("loop","i","0","n"),branch("check","a[i] "+(upper?">":"==")+" target"),ret("i","found"),close("ifEnd"),close("loopEnd"),ret(upper?"n":"-1"),close()],
 (a,target,step,done)=>{
  step("length","Start at index 0","Read the values in order.",{n:a.length,target});
  for(let i=0;i<a.length;i++){
   const hit=upper?a[i]>target:a[i]===target;
   const range={start:i,end:a.length-1,kind:"search" as const};
   step("check","Compare "+a[i]+" with "+target,hit?"This is the first qualifying position.":"Advance one position and check again.",{i,target,comparisons:i+1},{at:{i},kind:"compare",range,question:["Does this value qualify? Enter 1 for yes or 0 for no.",Number(hit)]});
   if(hit)return done(i,"All earlier values failed the test.",{i,target},{at:{i},kind:"found",range},"found");
  }
  done(upper?a.length:-1,upper?"No value is greater, so the insertion point is the end.":"The entire array has been checked.",{target,n:a.length});
 });
}
export function totals(label:string,values:readonly number[]){return {structure:sequence(label,values)};}
