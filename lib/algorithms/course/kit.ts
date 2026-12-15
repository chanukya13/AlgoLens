import {exercise,stmt,row,type ExerciseSpec,type Method,type Tier,type Row,type Emit,type Finish} from "../approaches/kit.ts";
import {topicFor} from "../topics.ts";
export * from "../approaches/kit.ts";

type Lesson = Pick<ExerciseSpec,"id"|"name"|"description"|"constraints"|"returns"|"presets"|"parameterLabel"|"concept"|"difficulty"|"bug"|"alternatives">;
type Run=(a:number[],p:number,bug:boolean,step:Emit,finish:Finish)=>void;
type Solution={tier:Tier; title:string; idea:string;time:string;timeWhy:string;space:string;spaceWhy:string;rows:Row[];play:Run};
export function solution(title:string,idea:string,time:string,timeWhy:string,space:string,spaceWhy:string,rows:Row[],play:Run,tier:Tier="Optimal"):Solution{
 return {tier,title,idea,time,timeWhy,space,spaceWhy,rows,play};
}
export function lesson(meta:Lesson,s:Solution,alternative:Method,after=false){
 const {title,tier,timeWhy,spaceWhy,idea,time,space,rows,play}=s;
 const requirements=topicFor(meta.id).requires;
 const ex=exercise({...meta,rows,technique:idea,intuition:idea,time,space,complexityNote:timeWhy+" "+spaceWhy,
   prerequisites:requirements.length?[...requirements]:["Whole numbers","Basic arithmetic"]},play);
 return {...ex,entry:{title,tier,timeWhy,spaceWhy,before:after?[]:[alternative],after:after?[alternative]:[]}};
}

export const fixed="The counters and indices occupy a fixed number of variables regardless of the input size.";
export const vector=["0 to 24 signed 32-bit integers.","The original order matters. Values may repeat."];
export const ascii=["0 to 24 printable ASCII characters.","Spaces and capitalization are preserved."];
export const either=(prompt:string,b:boolean):[string,number]=>[prompt+" Enter 1 for yes or 0 for no.",Number(b)];
export function extreme(id:string,v:string,x:string,op:"max"|"min"="max"){
 const expr=op+"("+v+", "+x+")";
 return stmt(id,v+" = Math."+expr,v+" = "+expr,v+" = "+expr,v+" = Math."+expr);
}
export const divide=(id:string,v:string,by:number)=>stmt(id,v+" /= "+by,v+" //= "+by,v+" /= "+by,v+" = Math.floor("+v+" / "+by+")");
export const reverseLoop=(key:string,i:string,start:string)=>row(key,"for (int "+i+" = "+start+"; "+i+" >= 0; "+i+"--) {","for "+i+" in range("+start+", -1, -1):","for (int "+i+" = "+start+"; "+i+" >= 0; "+i+"--) {","for (let "+i+" = "+start+"; "+i+" >= 0; "+i+"--) {");
export const interval=(start:number,end:number)=>start<=end?{start,end,kind:"window" as const}:undefined;
export const binary=["Enter 0 to 24 values, each either 0 or 1.","A run is a block of consecutive positions."];
