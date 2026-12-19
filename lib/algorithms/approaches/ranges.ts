import {calculate,operand,rowOf,withRows,type Working} from "../working.ts";
import {method,fn,stmt,branch,assign,times,ret,close,buffer,length,sequence,totals,boolReturn,plus} from "./kit.ts";
import type {Range} from "../types.ts";
const range=(start:number,end:number):Range=>({kind:"window",start,end});

const sum=plus("a[i]","a[j]");
export const pairs=method("Brute force","Try every pair","Fix a left index and check every different index to its right.",
 "O(n²)","There are n(n − 1)/2 pairs when no solution is found.","O(1)","Only the indices and a wide sum are needed.",
 [fn("pair","boolean","int[] a, int target"),length,times("outer","i","0","n"),times("inner","j","i + 1","n"),branch("check",...sum.map(s=>s+" == target") as [string,string,string,string]),
 boolReturn(true,"match"),close("ifEnd"),close("innerEnd"),close("outerEnd"),boolReturn(false),close()],
 (a,target,step,done)=>{
  step("length","Choose two different indices","Starting j at i + 1 avoids using an element twice.",{target,n:a.length});
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
   const value=a[i]+a[j];
   step("check","Try "+a[i]+" + "+a[j],"The sum is "+value+". We need "+target+".",{i,j,target,sum:value},{at:{i,j},kind:"compare",question:["What sum will these two positions produce?",value]});
   if(value===target)return done("true","The two distinct positions form the target.",{i,j,target},{at:{i,j},kind:"found"},"match");
  }
  done("false","Every distinct pair was tried.",{target});
 });
export const complements=method("Better","Store complements","For each value, look for its partner among the values seen so far. This also works without sorted order.",
 "O(n) expected","Each value needs a hash lookup and at most one insertion. Both take constant time on average.","O(n)","Up to n different values can be stored. Two pointers avoid that cost when input is sorted.",
 [fn("pairSet","boolean","int[] a, int target"),length,stmt("init","Set<Long> seen = new HashSet<>()","seen = set()","unordered_set<long long> seen","const seen = new Set()"),
 times("loop","i","0","n"),stmt("need","long need = (long) target - a[i]","need = target - a[i]","long long need = (long long)target - a[i]","const need = target - a[i]"),
 branch("test","seen.contains(need)","need in seen","seen.count(need)","seen.has(need)"),boolReturn(true,"hit"),close("ifEnd"),stmt("add","seen.add((long)a[i])","seen.add(a[i])","seen.insert(a[i])","seen.add(a[i])"),close("loopEnd"),boolReturn(false),close()],
 (a,target,step,done)=>{
  const seen=new Set<number>(),view=()=>totals("Seen values",[...seen]);
  step("init","Begin with no partners","Only earlier positions are eligible.",{target},view());
  for(let i=0;i<a.length;i++){
   const need=target-a[i];
   step("need","Look for "+need,"Subtracting the current value from the target gives its missing partner.",{i,need,target},{...view(),at:{i},question:["Which value would complete this pair?",need]});
   if(seen.has(need))return done("true","The partner was already seen at a different position.",{i,need},{...view(),at:{i},kind:"found"},"hit");
   seen.add(a[i]);step("add","Remember "+a[i],"A later position can pair with this value.",{i,size:seen.size},{...view(),at:{i}});
  }
  done("false","No required partner appeared earlier.",{target},view());
 });

export const prefixes=method("Brute force","Recompute every prefix","Start a fresh sum at index 0 for every prefix length.",
 "O(n²)","Prefix lengths are 1 through n. Their sum is n(n + 1)/2.","O(n)","The result holds n + 1 totals. Only counters and one sum are used beyond it.",
 [fn("prefixes","long[]"),length,buffer("init","out","n + 1",true),times("outer","i","1","n + 1"),assign("reset","sum","0","long"),
 times("inner","j","0","i"),stmt("add","sum += a[j]"),close("innerEnd"),stmt("save","out[i] = sum"),close("outerEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const out=[0],size=a.length+1;
  const view=(w:Working,read?:number,write?:number,allocate=false)=>({
   ...totals("Completed prefixes",out),
   work:withRows(w,rowOf("a",a,{read:read===undefined?[]:[read]}),rowOf("out",out,{size,write,allocate}))
  });
  step("init","Save the empty prefix","No entries contribute to the first total.",{length:0},
   view(calculate(a.length+" + 1 = "+size+" slots"),undefined,undefined,true));
  for(let i=1;i<=a.length;i++){
   let sum=0;
   step("reset","Restart the sum","We count the first "+i+" entries from scratch.",{i,sum},view(calculate("sum = 0")));
   for(let j=0;j<i;j++){
    const before=sum;
    sum+=a[j];
    step("add","Include "+a[j],"The prefix now covers indices 0 through "+j+".",{i,j,sum},
     {...view(calculate(before+" + "+operand(a[j]),"sum = "+sum),j),at:{j},question:["What is the new total?",sum]});
   }
   out.push(sum);
   step("save","Store "+sum,"This is the prefix of length "+i+".",{i,sum},
     view(calculate("out["+i+"] = sum",String(sum)),undefined,i));
  }
  done(out,"Every prefix has its own total.",{length:out.length},view(calculate("return out")));
 });

const prefixRows=[buffer("prefix","pre","n + 1",true),times("build","i","0","n"),stmt("acc","pre[i + 1] = pre[i] + a[i]"),close("buildEnd")];
export function pivot(prefix:boolean){
 return method(prefix?"Better":"Brute force",prefix?"Prefix table":"Sum both sides",prefix?"Look up the left sum and subtract two prefix totals to obtain the right sum.":"For every candidate, add up its left and right sides separately.",
 prefix?"O(n)":"O(n²)",prefix?"Build n prefixes and perform two constant-time lookups for each candidate.":"In the worst case, each of n candidates requires n − 1 additions.",
 prefix?"O(n)":"O(1)",prefix?"The prefix table stores n + 1 sums. A running total removes the table.":"Only two running sums and loop indices are kept.",
 [fn(prefix?"pivotTable":"pivotScan","int"),length,...prefix?prefixRows:[],times("loop","i","0","n"),
 ...prefix?[assign("left","left","pre[i]","long"),assign("right","right","pre[n] - pre[i + 1]","long")]:
 [assign("left","left","0","long"),assign("right","right","0","long"),times("before","j","0","i"),stmt("sumL","left += a[j]"),close("beforeEnd"),
 times("after","j","i + 1","n"),stmt("sumR","right += a[j]"),close("afterEnd")],
 branch("check","left == right"),ret("i","found"),close("ifEnd"),close("loopEnd"),ret("-1"),close()],
 (a,_,step,done)=>{
  const pre=[0];const view=()=>prefix?totals("Prefix sums",pre):{};
  step("length","Check each possible pivot","Exclude the candidate from both sides.",{n:a.length});
  if(prefix)step("prefix","Allocate the prefix array","Slot zero holds the empty prefix.",{n:a.length},view());
  if(prefix)a.forEach((x,i)=>{pre.push(pre[i]+x);step("acc","Store prefix "+(i+1),"Reuse the previous total.",{i,total:pre[i+1]},{...view(),at:{i}});});
  for(let i=0;i<a.length;i++){
   let left=0,right=0;
   if(prefix){
    left=pre[i];right=pre[a.length]-pre[i+1];
    step("right","Read both sides","Subtract the prefix through the pivot from the full sum.",{i,left,right},{...view(),at:{i}});
   }else{
    step("left","Test index "+i,"Reset the two sums.",{i,left,right},{at:{i}});
    for(let j=0;j<a.length;j++)if(j!==i){
     if(j<i)left+=a[j];else right+=a[j];
     step(j<i?"sumL":"sumR","Add "+a[j]+" to the "+(j<i?"left":"right"),"Skip the candidate itself.",{i,j,left,right},{at:{i,j}});
    }
   }
   step("check","Compare "+left+" and "+right,"The first match is the required pivot.",{i,left,right},{...view(),at:{i},kind:"compare",question:["Are the sums equal? Enter 1 or 0.",Number(left===right)]});
   if(left===right)return done(i,"Both sides balance here.",{i,left,right},{...view(),at:{i},kind:"found"},"found");
  }
  done(-1,"No index balanced the two sides.",{n:a.length},view());
 });
}
export function subarrays(recompute:boolean){
 return method(recompute?"Brute force":"Better",recompute?"Recalculate each sum":"Extend each range",recompute?"Choose both endpoints and add every value between them.":"Fix the start and add only the next value as the end moves right.",
 recompute?"O(n³)":"O(n²)",recompute?"There are n(n + 1)/2 ranges. Their lengths sum to n(n + 1)(n + 2)/6 additions.":"Each of the n(n + 1)/2 ranges needs just one new addition.",
 "O(1)","The endpoints, sum and match count occupy a fixed number of variables.",
 [fn("countRanges","int","int[] a, int target"),length,assign("init","count","0"),times("outer","i","0","n"),...recompute?[]:[assign("zero","sum","0","long")],
 times("inner","j","i","n"),...recompute?[assign("reset","sum","0","long"),times("scan","p","i","j + 1"),stmt("add","sum += a[p]"),close("scanEnd")]:[stmt("add","sum += a[j]")],
 branch("test","sum == target"),stmt("inc","count += 1"),close("ifEnd"),close("innerEnd"),close("outerEnd"),ret("count"),close()],
 (a,target,step,done)=>{
  let count=0;step("init","Start with zero matches","Each nonempty contiguous range is counted separately.",{count,target});
  for(let i=0;i<a.length;i++){
   let sum=0;
   for(let j=i;j<a.length;j++){
    const frame={range:range(i,j),at:{i,j}};
    if(recompute){sum=0;for(let p=i;p<=j;p++)sum+=a[p];}else sum+=a[j];
    step("add","Sum indices "+i+" through "+j,recompute?"This step groups all "+(j-i+1)+" additions in the inner scan.":"Extend the previous range with "+a[j]+".",{i,j,sum,count,target},{...frame,question:["What is the sum for indices "+i+" through "+j+"?",sum]});
    if(sum===target)step("inc","Count this range","The total matches the target.",{i,j,sum,count:++count},frame);
   }
  }
  done(count,"Every start and end pair has been visited.",{count});
 });
}

export function windowMethod(kind:"max"|"min"|"even",prefix:boolean){
 const even=kind==="even",min=kind==="min";
 const name=kind==="min"?"least":kind==="max"?"most":"evenCount";
 const metric=(i:string)=>even?"(a["+i+"] % 2 == 0 ? 1 : 0)":"a["+i+"]";
 const py=(i:string)=>even?"int(a["+i+"] % 2 == 0)":metric(i);
 const test=min?"sum < best":"sum > best";
 return method(prefix?"Better":"Brute force",prefix?"Prefix differences":"Rescan each window",
 prefix?"Precompute totals once. Subtract the prefix before a window from the prefix through its end.":"Move one step right and recalculate all k contributions from zero.",
 prefix?"O(n)":"O((n−k+1)k)",prefix?"Building n prefixes takes n additions. Each of the n − k + 1 windows needs one subtraction.":"There are n − k + 1 possible starts and exactly k additions per start. A window near n/2 gives quadratic work.",
 prefix?"O(n)":"O(1)",prefix?"Keep n + 1 prefix totals. A sliding update will remove this extra array.":"Only the best total, current total and loop indices are stored.",
 [fn(name,"long","int[] a, int k"),length,assign("init","best","0","long"),
 ...prefix?[buffer("prefix","pre","n + 1",true),times("build","i","0","n"),stmt("acc","pre[i + 1] = pre[i] + "+metric("i"),"pre[i + 1] = pre[i] + "+py("i")),close("buildEnd")]:[],
 times("outer","i","0","n - k + 1"),...prefix?[assign("calc","sum","pre[i + k] - pre[i]","long")]:[assign("reset","sum","0","long"),times("inner","j","i","i + k"),stmt("add","sum += "+metric("j"),"sum += "+py("j")),close("innerEnd")],
 branch("check","i == 0 || "+test,"i == 0 or "+test),stmt("keep","best = sum"),close("ifEnd"),close("outerEnd"),ret("best"),close()],
 (a,k,step,done)=>{
  let best=0;const pre=[0],value=(x:number)=>even?Number(x%2===0):x;
  const view=()=>prefix?{structure:sequence("Prefix totals",pre)}:{};
  step("init","Prepare to compare windows","The first complete window will set the baseline, even if it is negative. The initial zero is a placeholder.",{k,best});
  if(prefix)step("prefix","Allocate the prefix array","Start with the empty prefix and fill one slot per value.",{n:a.length,k},view());
  if(prefix)a.forEach((x,i)=>{pre.push(pre[i]+value(x));step("acc","Record prefix "+(i+1),"Add "+value(x)+" to the previous total.",{i,k,total:pre[i+1]},{...view(),at:{i}});});
  for(let i=0;i<=a.length-k;i++){
   let sum=0;
   const frame={...view(),range:range(i,i+k-1)};
   if(prefix){
    sum=pre[i+k]-pre[i];
    step("calc","Subtract "+pre[i]+" from "+pre[i+k],"Earlier values cancel, leaving exactly k contributions.",{i,k,sum},{...frame,question:["What total does this difference give?",sum]});
   }else{
    step("reset","Reset the total","This window starts at "+i+". Revisit all k positions.",{i,k,sum},frame);
    for(let j=i;j<i+k;j++){sum+=value(a[j]);step("add","Include index "+j,"This value contributes "+value(a[j])+".",{i,j,k,sum},{...frame,at:{j},question:["What will the running total become?",sum]});}
   }
   const keep=i===0||(min?sum<best:sum>best);
   step("check","Compare the full window",keep?"Use this total as the new best.":"The previous best still wins.",{i,k,sum,best},frame);
   if(keep){best=sum;step("keep","Save "+best,"This is the best full window so far.",{i,k,best},frame);}
  }
  done(best,"All possible starts have been considered.",{k,best});
 });
}
