import {calculate,check,showBuffer,rowOf} from "../working.ts";
import { method, fn, stmt, ret, branch, close, assign, length, stringLength, times, loop, boolReturn, sequence, buffer, totals, mutable, swap } from "./kit.ts";

export const stackArray=method("Optimal space","Use the input as a stack","Treat the input as an already loaded stack. A top index lets us pop from the end without copying the input first.",
 "O(n)","Writing n output values requires n pops from the index.","O(1)","Only the top index and loop counter are extra. The returned array needs n slots.",
 [fn("readStack","int[]"),length,buffer("init","out","n"),assign("top","top","n"),times("loop","i","0","n"),stmt("pop","top -= 1"),stmt("put","out[i] = a[top]"),close("loopEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const out:number[]=[];let top=a.length;
  const view=()=>({structure:{...sequence("Remaining stack",a.slice(0,top),"stack")!,output:[...out]}});
  step("init","Allocate the output array","Reserve one slot per value. No value has been popped yet.",{n:a.length},view());
  step("top","Load the input as a stack","The top starts just past the last occupied slot.",{top},view());
  for(let i=0;i<a.length;i++){
   top--;step("pop","Pop index "+top,"The last live position holds the next output.",{i,top},{...view(),at:{top},question:["What index will be popped?",top]});
   out.push(a[top]);step("put","Write "+a[top],"The last input value becomes the first output.",{i,top},{...view(),at:{top}});
  }
  done(out,"The top reached zero. The input values came out in reverse order.",{top},view());
 });
export const balance=method("Optimal","Balance counter","For one type of bracket, count unmatched openings. Reject an unmatched closing immediately.",
 "O(n)","Each bracket changes the counter once. An early negative balance can stop the scan.","O(1)","Only a counter and the current index are needed. Multiple bracket types would require remembering the order.",
 [fn("valid","boolean","String s"),stringLength,assign("init","depth","0"),times("loop","i","0","n"),
 stmt("change","depth += s.charAt(i) == '(' ? 1 : -1","depth += 1 if s[i] == '(' else -1","depth += s[i] == '(' ? 1 : -1","depth += s[i] == '(' ? 1 : -1"),
 branch("bad","depth < 0"),boolReturn(false,"reject"),close("ifEnd"),close("loopEnd"),ret("depth == 0"),close()],
 (a,_,step,done)=>{
  let depth=0;step("init","Begin with zero open pairs","A balanced prefix can never have more closings than openings.",{depth});
  for(let i=0;i<a.length;i++){
   depth+=a[i]===40?1:-1;
   step("change","Read "+String.fromCharCode(a[i]),"An opening adds one. A closing consumes one.",{i,depth},{at:{i},question:["What will the new balance be?",depth]});
   if(depth<0)return done("false","There is no opening for this closing bracket.",{i,depth},{at:{i}},"reject");
  }
  done(String(!depth),depth?"Some openings remain unmatched.":"No openings remain and no prefix went negative.",{depth});
 });
export const cancel=method("Brute force","Remove adjacent pairs","Find the first neighboring () pair. Remove it and repeat until no pair remains.",
 "O(n²)","Each removal can scan and copy a string of length n. There are at most n/2 removals.",
 "O(n)","A working copy and its next shorter version require at most linear storage.",
 [fn("cancelPairs","boolean","String s"),stmt("init","String work = s","work = s","string work = s","let work = s"),
 loop("loop","work.contains(\"()\")",'"()" in work','work.find("()") != string::npos','work.includes("()")'),
 stmt("find",'int i = work.indexOf("()")','i = work.index("()")','int i = (int)work.find("()")','const i = work.indexOf("()")'),
 stmt("remove","work = work.substring(0, i) + work.substring(i + 2)","work = work[:i] + work[i+2:]","work.erase(i, 2)","work = work.slice(0,i) + work.slice(i+2)"),close("loopEnd"),
 ret("work.isEmpty()","done","not work","work.empty()","work.length === 0"),close()],
 (a,_,step,done)=>{
  let work=String.fromCharCode(...a);const view=()=>({structure:sequence("Remaining brackets",[...work])});
  step("init","Start with the whole string","Every nonempty balanced string has an adjacent matching pair.",{remaining:work.length},view());
  while(work.includes("()")){
   const i=work.indexOf("()");step("find","Find a pair at "+i,"These neighbors can be removed together.",{i,remaining:work.length},{...view(),question:["How many characters will remain?",work.length-2]});
   work=work.slice(0,i)+work.slice(i+2);step("remove","Remove ()","New neighbors may now match.",{remaining:work.length},view());
  }
  done(String(!work),work?"The remaining characters cannot be paired.":"All pairs cancelled.",{remaining:work.length},view());
 });
export const greaterScan=method("Brute force","Scan to the right","For each element, search to the right until the first strictly greater value appears.",
 "O(n²)","On descending input the searches have lengths n − 1, n − 2, …, 0.","O(1)","Two loop indices are enough beyond the n returned values.",
 [fn("greater","int[]"),length,buffer("init","out","n",false,"-1"),times("outer","i","0","n"),times("inner","j","i + 1","n"),branch("test","a[j] > a[i]"),stmt("save","out[i] = a[j]"),stmt("stop","break"),close("ifEnd"),close("innerEnd"),close("outerEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const out=a.map(()=>-1),view=()=>totals("Next greater values",out);
  step("init","Fill with −1","Keep −1 if no greater neighbor appears.",{n:a.length},view());
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
   step("test","Compare "+a[j]+" with "+a[i],"Only a strictly larger value ends the search.",{i,j},{...view(),at:{i,j},kind:"compare",question:["Will this neighbor qualify? Enter 1 or 0.",Number(a[j]>a[i])]});
   if(a[j]>a[i]){out[i]=a[j];step("save","Set output "+i+" to "+a[j],"This is the nearest larger value.",{i,j},{...view(),at:{j},kind:"found"});break;}
  }
  done(out,"Every position has been checked.",{n:a.length},view());
 });
export const shiftQueue=method("Brute force","Shift after serving","Use a flat queue and physically shift each remaining item to the front after a removal.",
 "O(n²)","The first removal shifts n − 1 items, then n − 2, down to zero.","O(n)","A copy of n requests forms the queue, apart from the returned order.",
 [fn("serve","int[]"),length,stmt("queue","int[] q = a.clone()","q = a.copy()","vector<int> q = a","const q = [...a]"),buffer("init","out","n"),
 times("outer","i","0","n"),stmt("serve","out[i] = q[0]"),times("inner","j","1","n - i"),stmt("shift","q[j - 1] = q[j]"),close("innerEnd"),close("outerEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const q=[...a],out:number[]=[];
  const view=(write?:number)=>({
   structure:{...sequence("Waiting queue",a.slice(out.length),"queue")!,output:[...out]},
   buffers:[rowOf("q",q,{write})]
  });
  step("queue","Copy requests in arrival order","Serve index 0 every time.",{size:q.length},{buffers:[rowOf("q",q,{allocate:true})]});
  step("init","Allocate the output array","Write each request as it leaves the queue.",{n:a.length},view());
  for(let i=0;i<a.length;i++){
   out.push(q[0]);step("serve","Serve "+q[0],"This request has waited the longest.",{i,served:q[0]},{...view(),at:{i},question:["Which ID is served next?",q[0]]});
   for(let j=1;j<q.length;j++){q[j-1]=q[j];step("shift","Move slot "+j+" one place left","Close the gap made by serving the front.",{i,j},view(j-1));}
   q.pop();
  }
  done(out,"All requests left in arrival order.",{size:0},view());
 });
export const rotation=method("Optimal","Circular indexing","Read from index k modulo n and wrap around once. Even many rotations need just one output pass.",
 "O(n)","There are n output slots. One remainder computation determines each source position.","O(1)","A source index and a counter suffice beyond the returned array.",
 [fn("rotate","int[]","int[] a, int k"),length,buffer("init","out","n"),times("loop","i","0","n"),assign("pos","pos","(i + k) % n"),stmt("copy","out[i] = a[pos]"),close("loopEnd"),ret("out"),close()],
 (a,k,step,done)=>{
  const out:number[]=[],show=showBuffer(a,"out",out);
  const view=(...args:Parameters<typeof show>)=>({...totals("Rotated queue",out),work:show(...args)});
  step("init","Create the result","An empty queue skips the loop and needs no modulo operation.",{n:a.length,k},
    view(calculate("out = "+a.length+" slots"),{allocate:true}));
  for(let i=0;i<a.length;i++){
   const pos=(i+k)%a.length;
   step("pos","Wrap to index "+pos,"The remainder gives the source index after rotation.",{i,k,pos},
    {...view(calculate("("+i+" + "+k+") % "+a.length,"pos = "+pos),{read:[pos]}),at:{pos},question:["Which source index supplies the next item?",pos]});
   out.push(a[pos]);
   step("copy","Append "+a[pos],"The queue order is preserved after the wrap.",{i,pos},
    {...view(calculate("a["+pos+"]","out["+i+"] = "+a[pos]),{read:[pos],writeBuffer:i}),at:{pos}});
  }
  done(out,"The rotated order has one copy of every request.",{k},view(calculate("return out")));
 });
export const josephus=method("Optimal","Josephus recurrence","Work up from one survivor. For every larger circle, shift the winning index by k to undo the previous removal.",
 "O(n)","One constant-time arithmetic update is made for each size from 2 through n.","O(1)","Only the current size and winning index are stored. No queue copy is needed.",
 [fn("survivor","int","int[] a, int k"),length,assign("init","winner","0"),times("loop","size","2","n + 1"),stmt("shift","winner = (winner + k) % size"),close("loopEnd"),ret("a[winner]"),close()],
 (a,k,step,done)=>{
  let winner=0;step("init","One person wins at index 0","Use positions first. We will translate the final index to a person’s ID.",{size:1,winner,k},{at:{winner}});
  for(let size=2;size<=a.length;size++){
   const old=winner;winner=(winner+k)%size;
   step("shift","Rebuild a circle of "+size,"After a removal, counting restarts k places along. ("+old+" + "+k+") mod "+size+" gives the winner’s old position.",{size,winner,k},{at:{winner},question:["Which zero-based position wins at size "+size+"?",winner]});
  }
  done(a[winner],"Read the ID at the final winning index.",{winner},{at:{winner},kind:"found"});
 });
export const bubbleZero=method("Brute force","Swap past zeroes","Repeatedly move each nonzero one position left when a zero is immediately before it.",
 "O(n²)","Each of n passes checks up to n − 1 pairs.","O(1)","The swaps reuse the original array and one temporary value.",
 [mutable("pushZeroes"),length,times("outer","p","0","n"),times("inner","i","1","n"),branch("test","a[i - 1] == 0 && a[i] != 0","a[i - 1] == 0 and a[i] != 0"),swap("a[i - 1]","a[i]"),close("ifEnd"),close("innerEnd"),close("outerEnd"),ret("a"),close()],
 (a,_,step,done)=>{
  step("length","Start at the first pair","Move zeroes without reversing any two nonzero values.",{n:a.length});
  for(let p=0;p<a.length;p++)for(let i=1;i<a.length;i++){
   const move=a[i-1]===0&&a[i]!==0;
   step("test","Inspect adjacent values","Only a zero followed by a nonzero needs a swap.",{p,i},{mark:[i-1,i],kind:"compare",question:["Will this pair swap? Enter 1 or 0.",Number(move)]});
   if(move){[a[i-1],a[i]]=[a[i],a[i-1]];step("swap","Move zero right","The nonzero value shifts one position left.",{p,i},{mark:[i-1,i],kind:"swap"});}
  }
  done(a,"All remaining zeroes form a suffix.",{n:a.length});
 });
export const copyZero=method("Better","Temporary array","Write nonzero entries into a zero-filled buffer, then copy the buffer back.",
 "O(n)","One pass fills the buffer and one copies back, so 2n visits give linear work.","O(n)","There is one temporary slot per original value. The next approach removes this allocation.",
 [mutable("copyZeroes"),length,buffer("init","temp","n"),assign("write","write","0"),times("loop","i","0","n"),branch("test","a[i] != 0"),stmt("put","temp[write] = a[i]"),stmt("inc","write += 1"),close("ifEnd"),close("loopEnd"),times("second","i","0","n"),stmt("copy","a[i] = temp[i]"),close("secondEnd"),ret("a"),close()],
 (a,_,step,done)=>{
  const temp=a.map(()=>0);
  let write=0;
  const show=showBuffer(a,"temp",temp);
  const view=(...args:Parameters<typeof show>)=>({...totals("Temporary array",temp),work:show(...args)});
  step("init","Allocate zeroes","Unused positions already have the desired value.",{n:a.length},
   view(calculate("temp = "+a.length+" slots"),{allocate:true}));
  step("write","Start at slot 0","The write index points to the next free slot.",{write},view(calculate("write = 0")));
  a.forEach((x,i)=>{
   step("test","Inspect "+x,"Copy only nonzero values.",{i,write},
    {...view(check("if",x+" != 0",x!==0,"Copy to temp","Skip zero"),{read:[i]}),at:{i},question:["What will the write position become?",write+Number(x!==0)]});
   if(x!==0){
    temp[write]=x;
    step("put","Copy to temp["+write+"]","Read a["+i+"] and fill the next available slot.",{i,write},
      view(calculate("a["+i+"] = "+x,"temp["+write+"] = "+x),{read:[i],writeBuffer:write}));
    write++;
    step("inc","Advance the write position","The buffer preserves the original order.",{i,write},
      view(calculate((write-1)+" + 1","write = "+write)));
   }
  });
  temp.forEach((x,i)=>{
    a[i]=x;
    step("copy","Write "+x+" to index "+i,"Transfer the completed buffer to the original array.",{i},
     {...view(calculate("temp["+i+"]","a["+i+"] = "+x),{write:i,readBuffer:[i]}),at:{i}});
  });
  done(a,"The nonzero prefix is followed by zeroes.",{write},view(calculate("return a")));
 });
