import {calculate,check,showBuffer} from "../working.ts";
import {method,mutable,stmt,branch,assign,times,ret,close,buffer,length,loop,totals,swap} from "./kit.ts";

export function simpleSort(kind:"bubble"|"selection"|"insertion"){
 const insert=kind==="insertion",selection=kind==="selection";
 const x=insert?"j - 1":selection?"i":"j",y=insert||selection?"j":"j + 1";
 return method("Brute force",insert?"Insert with swaps":selection?"Exchange on sight":"Fixed bubble passes",
  insert?"Move the new value left one swap at a time. Shifting the group reduces writes.":selection?"Swap immediately on finding a smaller candidate. Selecting the minimum first saves writes.":"Scan every neighboring pair for every pass, even when the input is sorted.",
  "O(n²)",insert?"On reversed input each insertion travels all the way left. The distances sum to n(n − 1)/2.":selection?"There are n(n − 1)/2 pairs and potentially that many swaps.":"There are n − 1 passes of n − 1 comparisons. No pass stops early.",
  "O(1)","All exchanges use the same temporary value and loop indices.",
  [mutable("sortValues"),length,times("pass","i",insert?"1":"0",insert?"n":"n - 1"),
   ...insert?[assign("cursor","j","i"),loop("test","j > 0 && a[j - 1] > a[j]","j > 0 and a[j - 1] > a[j]")]:
    [times("inner","j",selection?"i + 1":"0",selection?"n":"n - 1"),branch("test","a["+x+"] > a["+y+"]")],
   swap("a["+x+"]","a["+y+"]"),...insert?[stmt("decrement","j -= 1")]:[close("ifEnd")],close("innerEnd"),close("passEnd"),ret("a"),close()],
  (a,_,step,done)=>{
   const n=a.length;let comparisons=0,swaps=0;
   step("length","Prepare to order "+n+" values","Move smaller values toward the left.",{n,comparisons,swaps});
   for(let i=insert?1:0;i<(insert?n:n-1);i++){
    const pass=insert?i:i+1;
    step("pass","Begin pass "+pass,insert?"Insert the next value into the ordered prefix.":selection?"Find smaller candidates for position "+i+".":"Scan all neighboring pairs again.",{i,pass,comparisons,swaps},{at:{i}});
    for(let j=insert?i:selection?i+1:0;insert?j>0:j<(selection?n:n-1);j+=insert?-1:1){
     const l=insert?j-1:selection?i:j,r=insert||selection?j:j+1;
     const move=a[l]>a[r];
     step("test","Compare "+a[l]+" with "+a[r],move?"Exchange these values to move the smaller one left.":"Their relative order is correct.",{pass,i,j,comparisons:++comparisons,swaps},{mark:[l,r],kind:"compare",question:["Will these positions swap? Enter 1 or 0.",Number(move)]});
     if(!move){if(insert)break;continue;}
     [a[l],a[r]]=[a[r],a[l]];
     step("swap","Swap positions "+l+" and "+r,"The smaller value now occupies the earlier slot.",{pass,i,j,comparisons,swaps:++swaps},{mark:[l,r],kind:"swap"});
    }
   }
   done(a,"The array is in nondecreasing order.",{comparisons,swaps},{range:n?{start:0,end:n-1,kind:"sorted"}:undefined});
  });
}
const limit=(key:string,expr:string)=>stmt(key,"int "+key+" = Math.min("+expr+", n)",key+" = min("+expr+", n)","int "+key+" = min("+expr+", n)","const "+key+" = Math.min("+expr+", n)");
export const makeMerge=(descending=false)=>method("Optimal time","Bottom-up merge sort","For the same sorting task, merge neighboring sorted runs of length 1, 2, 4 and so on. Equal values come from the left run first.",
 "O(n log n)","Each round processes all n values. Doubling run width needs ceil(log₂ n) rounds, optimal in the worst case for comparison sorting.",
 "O(n)","A reusable n-element buffer trades memory for faster sorting. Choose the in-place method if the exercise requires constant extra space.",
 [mutable("mergeSort"),length,buffer("init","temp","n"),assign("start","width","1"),loop("round","width < n"),assign("base","lo","0"),loop("pair","lo < n"),
 limit("mid","lo + width"),limit("hi","lo + 2 * width"),assign("left","l","lo"),assign("right","r","mid"),
 times("write","p","lo","hi"),branch("test","r == hi || (l < mid && a[l] <= a[r])","r == hi or (l < mid and a[l] <= a[r])"),stmt("takeL","temp[p] = a[l]"),stmt("incL","l += 1"),stmt("skip","continue"),close("ifEnd"),stmt("takeR","temp[p] = a[r]"),stmt("incR","r += 1"),close("writeEnd"),
 times("copy","p","lo","hi"),stmt("save","a[p] = temp[p]"),close("copyEnd"),stmt("advance","lo = hi"),close("pairEnd"),stmt("double","width *= 2"),close("roundEnd"),ret("a"),close()],
 (a,_,step,done)=>{
  const n=a.length,temp=Array<number>(n).fill(0);
  let width=1;
  const show=showBuffer(a,"temp",temp);
  step("init","Allocate one merge buffer","Each single value is already a sorted run.",{n,width},
    {work:show(calculate("temp = "+n+" slots"),{allocate:true})});
  while(width<n){
   for(let lo=0;lo<n;lo+=2*width){
    const mid=Math.min(lo+width,n),hi=Math.min(lo+2*width,n);
    let l=lo,r=mid;
    const view=(end:number)=>totals("Merged values for this pair",temp.slice(lo,end));
    step("hi","Merge from "+lo+" through "+(hi-1),"The second run starts at "+mid+". Either run may finish first.",{lo,mid,hi,width},{mark:[lo,...(mid<hi?[mid]:[])],
     work:show(calculate("mid = "+mid,"hi = "+hi),{read:[lo,...(mid<hi?[mid]:[])]})});
    for(let p=lo;p<hi;p++){
     const left=r===hi||(l<mid&&(descending?a[l]>=a[r]:a[l]<=a[r])),chosen=left?l:r;
     const read=[...(l<mid?[l]:[]),...(r<hi?[r]:[])];
     // Show only the decisive clause. Short-circuiting avoids reading beyond either run.
     const test=r===hi?r+" == "+hi:l===mid?l+" < "+mid:a[l]+(descending?" ≥ ":" ≤ ")+a[r];
     const why=r===hi?"The right side is empty. Take the next left value.":
       l===mid?"The left side is empty. Take the next right value.":
       descending?"The changed comparison favors the larger front.":"Use the smaller front. Take the left one on a tie.";
     step("test","Choose the next value",why,{width,l,r,p},{...view(p),mark:read,kind:"compare",
       work:show(check("if",test,left,"Take left","Take right"),{read}),question:["Which value enters the buffer next?",a[chosen]]});
     temp[p]=a[chosen];
     step(left?"takeL":"takeR","Copy "+temp[p]+" from the "+(left?"left":"right"),"The buffer stays in order.",{width,l,r,p},{...view(p+1),at:{chosen},
       work:show(calculate("a["+chosen+"]","temp["+p+"] = "+temp[p]),{read:[chosen],writeBuffer:p})});
     if(left)l++;else r++;
    }
    for(let p=lo;p<hi;p++){
     a[p]=temp[p];
     step("save","Write index "+p,"The buffered value can safely replace its original slot.",{width,p,lo,hi},
      {...view(hi),at:{p},work:show(calculate("temp["+p+"]","a["+p+"] = "+a[p]),{readBuffer:[p],write:p})});
    }
   }
   width*=2;step("double","Double the run width","Each new run combines two runs from the previous round.",{width,n},{work:show(calculate(width/2+" × 2","width = "+width))});
  }
  done(a,"One complete sorted run remains.",{n,width},{work:show(calculate("return a")),range:n?{start:0,end:n-1,kind:"sorted"}:undefined});
 });

export const merge=makeMerge();
