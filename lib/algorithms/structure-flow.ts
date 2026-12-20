import { displayResult, textProblems } from "./topics.ts";
import { calculate, check, integerDivision, operand, type Working } from "./working.ts";
import type { CodeLine, Trace, TraceStep, Value } from "./types.ts";

// Keep the diagram (pointers, stack, tree, matrix, etc.) on screen while
// following the actual recorded execution. Never execute source text or
// interpolate values from a future frame. Only the next line ID is needed.
export function flowForStep(trace:Trace, step:TraceStep, source:readonly CodeLine[], changedLine=false):Working {
  const {algorithm:id,steps}=trace;
  const {lineId:op,variables:v,array:a,result,index}=step;
  const previous=steps[index-1], before=previous?.variables??{};
  const line=source.findIndex(row=>row.id===op)+1;
  const next=source.findIndex(row=>row.id===steps[index+1]?.lineId)+1;
  const back=next<=line;
  const route=next ? (next===line?"Repeat line ":back?"Back to line ":"Line ")+next : undefined;
  const write=(expression:string,evaluation?:string)=>calculate(expression,evaluation,route,back);
  const test=(expression:string,value:boolean,yes:string,no:string,keyword:"if"|"while"|"for"="if",evaluation?:string)=>
    check(keyword,expression,value,yes,no,evaluation);
  const shorten=(s:string)=>s.length>29?s.slice(0,25)+"…":s;
  const plain=(n:Value)=>typeof n==="string"&&n.length===1?JSON.stringify(n):String(n);
  const arrayValue=(x:number)=>textProblems.has(id)?JSON.stringify(String.fromCharCode(x)):String(x);
  const assignment=(name:string)=>`${name} = ${plain(v[name])}`;
  const ref=!trace.approach||trace.approach==="reference";
  if(step.work){
    if(step.work.decision||step.work.next||step.terminal)return step.work;
    return {...step.work,next:route,repeat:back};
  }

  if(result){
    if(result.kind==="error"||result.kind==="limit")return calculate("Stop",shorten(result.label));
    const value=displayResult(id,result.value);
    if(id==="string"&&!ref){
      const text=String.fromCharCode(...trace.input.array);
      return calculate(shorten(JSON.stringify([...text].reverse().join(""))+" == "+JSON.stringify(text)),`return ${value}`);
    }
    if(id==="power-of-two"&&!changedLine)return calculate(ref?`${v.n} > 0 and ${v.rest} == 0`:`${v.n} == 1`,`return ${value}`);
    if(id==="bubble-sort"&&ref)return calculate("Finished",shorten(value));
    return calculate("return "+shorten(value));
  }

  // A lab can replace just one source line. In that case show its actual
  // state change, without applying the original lesson's rule to a mutation.
  const delta=Object.keys(v).filter(k=>v[k]!=null&&before[k]!==v[k]);
  function recordedChange(){
    const cells=previous?a.flatMap((n,i)=>previous.array[i]!==n?[i]:[]):[];
    if(cells.length===2&&a[cells[1]]===previous.array[cells[0]]&&a[cells[0]]===previous.array[cells[1]]){
      const [p,q]=cells;
      return write(`a[${p}] ↔ a[${q}]`,`${arrayValue(a[p])}, ${arrayValue(a[q])}`);
    }
    if(cells.length===1){
      const p=cells[0];
      return write(`a[${p}] = ${arrayValue(previous.array[p])}`,arrayValue(a[p]));
    }
    const values=delta.filter(k=>!["comparisons","swaps","steps","pass"].includes(k));
    const k=values.find(k=>before[k]!=null&&!["i","j","r","l"].includes(k))??values[0];
    if(k&&before[k]!=null&&typeof before[k]===typeof v[k])
      return write(`${k} = ${shorten(plain(before[k]))}`,shorten(plain(v[k])));
    if(k&&values.length<=2)return write(shorten(values.map(assignment).join(", ")));
    const detail=step.action.length<=36?step.action:values.length?shorten(assignment(values[0])):shorten(step.action);
    return write(detail);
  }
  if(changedLine)return recordedChange();

  const i=Number(v.i),j=Number(v.j),l=Number(v.l),r=Number(v.r);
  const mid=Number(v.mid),target=Number(v.target),n=a.length;
  const char=(p:number)=>JSON.stringify(String.fromCharCode(a[p]));
  const cell=(p:number)=>`a[${p}] = ${arrayValue(a[p])}`;
  const input=trace.input.array;
  const add=(total:string,x:number)=>{
    const sum=Number(v[total]);
    return write(`${sum-x} + ${operand(x)}`,assignment(total));
  };
  // Index scans and divide-and-conquer searches.
  if(op==="length")return write("a.length",`n = ${n}`);
  if(op==="mid"||op==="middle"){
    const low=Number(v.low),high=Number(v.high);
    const expression=op==="middle"?`(${low} + ${high}) ÷ 2`:`${low} + (${high-low} ÷ 2)`;
    return integerDivision(write(expression,assignment("mid")),op==="middle"?low+high:high-low,2);
  }
  switch(id){
    case "binary-search":
      if(op==="low")return write("low = 0");
      if(op==="high")return write(`${n} − 1`,assignment("high"));
      if(op==="loop")return test(`${v.low} ≤ ${v.high}`,Number(v.low)<=Number(v.high),"Find mid","Return −1","while");
      if(op==="equal")return test(`${a[mid]} == ${target}`,a[mid]===target,"Return mid","Compare sizes");
      if(op==="compare")return test(`${a[mid]} < ${target}`,a[mid]<target,"Move low","Move high");
      if(op==="right")return write(`${mid} + 1`,assignment("low"));
      if(op==="left")return write(`${mid} − 1`,assignment("high"));
      if(op==="check")return test(`${a[i]} == ${target}`,a[i]===target,"Return index","Keep looking");
      break;
    case "first-occurrence": case "upper-bound": case "search-insert":{
      const upper=id==="upper-bound";
      if(op==="check")return test(`${a[i]} ${upper?">":"=="} ${target}`,upper?a[i]>target:a[i]===target,"Return index","Keep looking");
      if(op==="test"&&!ref)return test(`${a[i]} ≥ ${target}`,a[i]>=target,"Return index","Keep looking");
      if(op==="test")return test(`${a[mid]} ${upper?"≤":"<"} ${target}`,upper?a[mid]<=target:a[mid]<target,"Move low","Move high");
      if(op==="init"||op==="limit")return write(`low = 0, high = ${v.high}`);
      if(op==="advance"||op==="right")return write(`${before.mid} + 1`,assignment("low"));
      if(op==="keep"||op==="left")return write(`high = mid`,assignment("high"));
      break;
    }
    case "bubble-sort":case "merge-sort":case "selection-sort":case "insertion-sort":{
      if(op==="outer")return test(`${v.end} > 0`,Number(v.end)>0,"Begin pass","Finish","for");
      if(op==="inner")return test(`${i} < ${v.end}`,i<Number(v.end),"Compare pair","End pass","for");
      if(op==="pass"){
        const end=id==="insertion-sort"?n:n-1;
        return test(`${i} < ${end}`,i<end,"Start pass","Finish","for");
      }
      if(op==="flag"||op==="changed")return write(assignment("swapped"));
      if(op==="check")return test(`!${v.swapped}`,!v.swapped,"Stop early","Check next pass");
      if(op==="compare")return test(`${a[i]} > ${a[i+1]}`,a[i]>a[i+1],"Swap","Keep order");
      if(op==="temp")return write(cell(i),assignment("temp"));
      if(op==="assign")return write(`a[${i}] = a[${i+1}]`,cell(i));
      if(op==="swap"&&id==="bubble-sort"&&ref)return write(`a[${i+1}] = temp`,cell(i+1));
      if(op==="test"){
        if(id==="insertion-sort"){
          const key=ref?Number(v.key):a[j];
          return test(j>0?`${j} > 0 and ${a[j-1]} > ${key}`:"0 > 0",j>0&&a[j-1]>key,ref?"Shift right":"Swap",ref?"Place key":"End pass","while");
        }
        if(id==="selection-sort"&&ref){
          const best=Number(v.best);
          return test(`${a[j]} < ${a[best]}`,a[j]<a[best],"Save index","Keep best");
        }
        const [p,q]=id==="selection-sort"?[i,j]:[j,j+1];
        return test(`${a[p]} > ${a[q]}`,a[p]>a[q],"Swap","Keep order");
      }
      if(op==="hold")return write(cell(i),assignment("key"));
      if(op==="keep")return write(`best = j`,assignment("best"));
      if(op==="shift"||op==="place")return write(`a[${j}] = ${op==="place"?"key":`a[${j-1}]`}`,cell(j));
      break;
    }
    case "sort-colors":
      if(op==="zero")return test(`${a[i]} == 0`,a[i]===0,"Move left","Check for 2");
      if(op==="alloc")return write("count = [0, 0, 0]");
      if(op==="put")return write(cell(Number(v.p)));
      break;
    case "array-maximum":
      if(op==="test")return test(`${a[j]} > ${a[i]}`,a[j]>a[i],"Reject candidate","Keep testing");
      break;
    case "move-zeroes":
      if(op==="test"&&ref)return test(`${a[Number(v.read)]} ≠ 0`,a[Number(v.read)]!==0,"Copy value","Skip zero");
      if(op==="test")return test(`${a[i-1]} == 0 and ${a[i]} ≠ 0`,a[i-1]===0&&a[i]!==0,"Swap","Keep order");
      if(op==="copy"||op==="fill")return write(cell(Number(v.write)));
      break;
    case "stock-profit":
      if(op==="check")return write(`${a[r]} − ${operand(a[l])}`,`best = ${v.best}`);
      break;
    case "water-container":
      if(op==="save"||op==="check")return write(`${r-l} × ${Math.min(a[r],a[l])}`,`area = ${v.area??v.value}`);
      break;
  }

  // Mirrored positions, character buffers and pairs of values.
  if((id==="string"||id==="two-pointers"||id==="reverse-array")&&ref){
    if(op==="init")return write(`l = ${l}, r = ${r}`);
    if(op==="loop")return test(`${l} < ${r}`,l<r,"Inspect pair","Finish","while");
    if(op==="compare"&&id==="string")return test(`${char(l)} ≠ ${char(r)}`,a[l]!==a[r],"Return false","Move inward");
    if(op==="compare")return write(`${a[l]} + ${operand(a[r])}`,assignment("sum"));
    if(op==="move")return write(`${before.l} + 1, ${before.r} − 1`,`l = ${l}, r = ${r}`);
    if(op==="right"||op==="left")return write(op==="right"?`${before.r} − 1`:`${before.l} + 1`,assignment(op==="right"?"r":"l"));
  }
  if((id==="string"||id==="reverse-string")&&(op==="append"||op==="add")){
    const p=id==="string"?n-1-i:i;
    return write(`s[${p}] = ${char(p)}`,op==="append"||id==="string"?"Append":"Prepend");
  }
  if(id==="list-palindrome"){
    if(op==="test"){
      const p=ref?l:i,q=ref?r:Number(v.q);
      return test(`${a[p]} ≠ ${a[q]}`,a[p]!==a[q],"Return false","Check next pair","if",`nodes ${p}, ${q}`);
    }
    if(op==="add")return write(`node ${i} → ${a[i]}`,`a[${i}] = ${a[i]}`);
    if(op==="move")return write(`q = node ${j}`,`value = ${a[j]}`);
  }
  if((id==="two-pointers"||id==="two-sum")&&!ref&&(op==="check"||op==="test"))
    return test(`${a[i]} + ${operand(a[j])} == ${target}`,v.sum===target,"Pair found","Try next pair","if",`sum = ${v.sum}`);
  if((id==="two-sum"||id==="two-pointers")&&op==="need")
    return write(`${target} − ${operand(a[Number(v.i??v.j)])}`,assignment("need"));
  if(id==="count-vowels"||id==="reverse-vowels"){
    const p=op==="lTest"?l:op==="rTest"?r:i;
    if(op==="test"||op.endsWith("Test")){
      const skip=op==="lTest"||op==="rTest";
      const vowel="aeiouAEIOU".includes(String.fromCharCode(a[p]));
      return test(`${char(p)} ${skip?"∉":"∈"} vowels`,skip?!vowel:vowel,skip?"Move inward":"Save vowel",skip?"Keep position":"Skip");
    }
    if(op==="add")return write(`Read ${char(i)}`,v.count!==undefined?assignment("count"):"Save vowel");
  }
  if((id==="balanced-parentheses"||id==="minimum-add")&&(op==="push"||op==="pop"||op==="change"||op==="need")){
    const key=op==="need"?"missing":v.depth!=null?"depth":v.size!=null?"size":null;
    const action=op==="need"?"Missing (":op==="change"?"Read":op==="push"?"Push":"Pop";
    return write(action+" "+char(i),key?assignment(key):"index "+i);
  }
  if(id==="balanced-parentheses"&&op==="check")return test(`${char(i)} == "("`,a[i]===40,"Push","Check stack");
  if(id==="adjacent-pairs"&&op==="test")return test(`${char(i)} == ${char(i-1)}`,a[i]===a[i-1],"Remove pair","Move right");
  if(id==="adjacent-pairs"&&(op==="push"||op==="pop"))return write(`${op} ${char(i)}`,assignment("size"));
  if(id==="last-word"&&op==="count")return write("Count letter",assignment("size"));
  if(id==="distinct-count"||id==="first-duplicate"||id==="hash-table"){
    if(op==="test"&&!ref)return test(`${a[i]} == ${a[j]}`,a[i]===a[j],id==="hash-table"?"Add one":"Seen before","Keep checking");
    if(op==="test")return test(`seen contains ${a[i]}`,steps[index+1]?.lineId==="found","Return duplicate","Store value");
    if(op==="loop")return write(`count[${v.x}]`,String(v.count));
    if(op==="add"&&id==="hash-table"&&ref)return write(`${before.count} + 1`,`count[${v.x}] = ${v.count}`);
    if(op==="add"&&ref)return write(`seen.add(${a[i]})`,v.size!==undefined?assignment("size"):undefined);
  }

  // Totals and windows. Read the operands actually used in this snapshot.
  if(id==="pivot-index"){
    if(op==="check")return test(`${v.left} == ${v.right}`,v.left===v.right,"Return index","Try next");
    if(op==="right"&&ref)return write(`${v.total} − ${operand(Number(v.left))} − ${operand(a[i])}`,assignment("right"));
    if(op==="sum")return add("total",a[i]);
  }
  if(id==="highest-altitude"&&op==="add")return add("left",a[Number(v.j??v.i)]);
  if(id==="consecutive-ones"&&op==="update")return write(`${j} − ${i}`,assignment("best"));
  if(id==="max-subarray"&&op==="save")return write(`max(${before.best}, ${v.total})`,assignment("best"));
  if(id==="valid-splits"&&(op==="test"||op==="keep")){
    const left=Number(v.left??before.left),right=Number(v.right??before.right);
    if(Number.isFinite(left)&&Number.isFinite(right))
      return test(`${left} ≥ ${right}`,left>=right,"Count split","Skip split","if",assignment("count"));
  }
  if(id==="subarray-count"){
    if(op==="add"&&ref)return add("sum",a[i]);
    if(op==="add")return write(`a[${i}…${j}]`,assignment("sum"));
    if(op==="match")return write(`${v.sum} − ${operand(target)}`,assignment("needed"));
    if(op==="save")return write(`Store prefix ${v.sum}`);
    if(op==="inc")return write(`sum = ${v.sum}`,assignment("count"));
  }
  if(id==="sliding-window"||id==="minimum-window"||id==="window-evens"){
    const min=id==="minimum-window", k=Number(v.k);
    if(op==="initial")return test(`${i} < ${k}`,i<k,"Add element","Save sum","for");
    if(op==="slide")return test(`${v.next} < ${n}`,Number(v.next)<n,"Slide window","Return max","for");
    if(op==="update"&&id==="sliding-window"){
      return write(`${before.sum} − ${operand(a[Number(v.next)-k])} + ${operand(a[Number(v.next)])}`,assignment("sum"));
    }
    if(op==="compare")return test(`${v.sum} > ${v.max}`,Number(v.sum)>Number(v.max),"Update max","Keep max");
    if(op==="test"||op==="check"){
      const x=Number(v.current??v.sum), best=Number(v.best), first=op==="check"&&i===0;
      return test((op==="check"?`${i} == 0 or `:"")+`${x} ${min?"<":">"} ${best}`,first||(min?x<best:x>best),"Save window","Keep best");
    }
    if(op==="add"||op==="incoming"||op==="remove"||op==="acc"){
      const p=op==="remove"?i-k:Number(v.j??v.i);
      const x=id==="window-evens"?Number(a[p]%2===0):a[p];
      const key=op==="acc"?"total":v.current!=null?"current":"sum";
      if(op==="remove")return write(`${before.current} − ${operand(x)}`,assignment(key));
      return add(key,x);
    }
    if(op==="calc")return write(`pre[${i+k}] − pre[${i}]`,assignment("sum"));
  }
  if(id==="shortest-window"||id==="flip-ones"){
    const flip=id==="flip-ones";
    if(op==="test")return test(`${v.score} ${flip?"≤":"≥"} ${v.k}`,flip?Number(v.score)<=Number(v.k):Number(v.score)>=Number(v.k),"Check length","Skip window");
    if(op==="update")return write(`${r} − ${l} + 1`,`length = ${r-l+1}`);
    if(op==="add"||op==="drop"){
      const value=a[op==="add"?r:l], x=flip?1-value:value;
      return write(`${before.score} ${op==="add"?"+":"−"} ${x}`,assignment("score"));
    }
  }

  if(op==="prefix")return write("pre = "+(n+1)+" slots","pre[0] = 0");
  if(id==="ticket-time"&&!ref){
    if(op==="copy")return write("left = "+n+" slots");
    if(op==="allocate")return write("q = [ ]");
    if(op==="value")return write(cell(i),`left[${i}] = ${a[i]}`);
    if(op==="enqueue")return write(`Enqueue ${i}`,assignment("size"));
    if(op==="first")return write("q[front]",assignment("p"));
    if(op==="buy")return write(`${Number(v.remaining)+1} − 1`,`left[${v.p}] = ${v.remaining}`);
    if(op==="tick")return write(`${Number(v.seconds)-1} + 1`,assignment("seconds"));
    if(op==="more")return test(`${v.remaining} > 0`,Number(v.remaining)>0,"Rejoin queue","Leave queue");
    if(op==="return")return write("Enqueue "+v.p);
  }
  if((id==="rotate-queue"||id==="last-remaining")&&op==="init")return write(v.i==null?"q = [ ]":"Enqueue "+a[i],assignment("size"));
  // Pointers, call frames and queues.
  if(id==="linked-list"&&ref){
    if(op==="init")return write("prev = null",`curr = ${v.curr}`);
    if(op==="loop")return test(`${v.curr} ≠ null`,v.curr!=="null","Save next","Return prev","while");
    if(op==="save")return write("next = curr.next",String(v.next));
    if(op==="rewire")return write(`${v.curr}.next`,String(v.prev));
    if(op==="advance")return write(`prev = ${v.prev}`,`curr = ${v.curr}`);
  }
  if(id==="remove-list-value"){
    if(op==="heads")return test(n?`${a[0]} == ${target}`:"head ≠ null",n>0&&a[0]===target,"Move head","Check rest","while");
    if(op==="test"&&ref){
      const value=a[Number(v.next)];
      return test(`${value} == ${target}`,value===target,"Bypass node","Move along");
    }
    if(!ref&&(op==="test"||op==="add")){
      const p=step.pointers.find(p=>p.name==="head")?.index;
      if(p!=null)return test(`${a[p]} ≠ ${target}`,a[p]!==target,"Keep node","Skip node");
    }
  }
  if(id==="list-length"&&op==="test")return test(`${v.head==="null"?"null":"node "+v.head} == null`,v.head==="null","Return 0","Count rest");
  if(id==="list-middle"&&op==="half")return integerDivision(write(`${v.size} ÷ 2`,assignment("half")),Number(v.size),2);
  if(id==="queue"||id==="stack"||id==="reverse-array"){
    if(op==="init"&&v.n!=null)return write("out = "+n+" slots");
    if(op==="loop")return test(`${v.size} > 0`,Number(v.size)>0,id==="queue"?"Dequeue":"Pop","Return output","while");
    if(op==="push")return write(step.action,assignment("size"));
    if(op==="pop"&&v.removed!=null)return write(step.action,`out[${Number(v.processed)-1}] = ${v.removed}`);
    if(op==="output")return write("out = []");
  }
  if((id==="last-remaining"||id==="rotate-queue")&&op==="rotate")
    return write("Front → back",assignment("moves"));
  if(id==="last-remaining"&&op==="remove")return write("Remove front",assignment("size"));
  if(id==="queue"&&op==="serve")return write(`out[${i}] = ${v.served}`);
  if(id==="queue"&&op==="shift")return write(`q[${j-1}] = q[${j}]`);
  if(id==="last-remaining"&&op==="shift")return write(`(${before.winner} + ${v.k}) % ${v.size}`,assignment("winner"));
  if(id==="ticket-time"&&op==="add")return write(`${before.seconds} + min(${v.limit}, ${a[i]})`,assignment("seconds"));
  if(id==="next-greater"){
    if(op==="test")return test(`${a[j]} > ${a[i]}`,a[j]>a[i],"Save answer","Keep looking");
    if(op==="compare"){
      const top=a[Number(v.top)];
      return test(`${top} < ${a[i]}`,top<a[i],"Resolve index","Push index","while");
    }
    if(op==="resolve"||op==="save")return write(op==="resolve"?`out[${j}] = ${a[i]}`:`out[${i}] = ${a[j]}`);
  }
  if(id==="recursion"||id==="recursive-count"||id==="array"){
    if(op==="call")return test(`${i} == ${n}`,i===n,"Return 0","Call again");
    if(op==="base")return write("return "+v.returned);
    if(op==="test")return test(`${a[i]} == ${target}`,a[i]===target,"Count match","Keep looking");
    if(op==="add")return write(`${a[i]} + ${operand(Number(before.returned))}`,`return ${v.returned}`);
    if(op==="done"&&v.tail!=null)return write(`${v.tail} + ${Number(v.returned)-Number(v.tail)}`,`return ${v.returned}`);
  }

  // Coordinates and node numbers are zero based throughout the course.
  if(id==="row-sums"||id==="column-sums"){
    const row=id==="row-sums";
    if(op==="test")return test(`${v.group} == ${v.g}`,v.group===v.g,"Add cell","Skip cell");
    if(op==="key"&&step.gridColumns)return row
      ?integerDivision(write(`${i} ÷ ${step.gridColumns}`,assignment("group")),i,step.gridColumns)
      :write(`${i} % ${step.gridColumns}`,assignment("group"));
    if(op==="add"&&v.total!=null)return add("total",a[i]);
  }
  if(id==="diagonal-sum"){
    if(op==="test")return test(`${v.r} == ${v.c}`,v.r===v.c,"Add cell","Skip cell");
    if(op==="cell")return write(`${i} × ${step.gridColumns} + ${i}`,assignment("index"));
    if(op==="add")return add("sum",a[Number(v.index??(r*Number(step.gridColumns)+Number(v.c)))]);
  }
  if(id==="transpose"||id==="rotate-image"){
    if(op==="dest")return write(`${v.c} × ${v.rows} + ${id==="transpose"?r:Number(v.rows)-1-r}`,assignment("dest"));
    if(op==="write")return write(`a[${r}][${v.c}]`,`out[${v.dest??v.p}] = ${input[r*Number(step.gridColumns)+Number(v.c)]}`);
  }
  if(id.startsWith("tree-")){
    if(op==="base"||op==="skip")return write(`index ${i} ≥ ${n}`,op==="base"?"Return":"Skip");
    if(op==="pop")return write("Pop stack",assignment("i"));
    if(op==="guard"||op==="empty")return test(`${i} ≥ ${n}`,i>=n,"Return","Visit node");
    if(op==="leaf")return test(`2 × ${i} + 1 ≥ ${n}`,2*i+1>=n,"Count leaf","Skip");
    if(op==="combine")return write(id==="tree-depth"?`1 + max(${v.left}, ${v.right})`:`${v.left} + ${operand(Number(v.right))}`,`return ${v.answer}`);
    if(op==="left"||op==="right"){
      const offset=op==="left"?1:2;
      return write(`2 × ${i} + ${offset}`,`index = ${2*i+offset}`);
    }
    if(op==="visit")return write(`Visit node ${i<0?-i-1:i}`,`value = ${a[i<0?-i-1:i]}`);
  }
  if(id==="test-bit"||id==="toggle-bit"||id==="count-bits"||id==="power-of-two"||id==="bit-complement"){
    if(op==="mask")return write(`1 << ${v.k}`,assignment("mask"));
    if(op==="apply"||op==="flip")return write(`${v.n} ${id==="test-bit"?"&":"^"} ${v.mask}`,assignment("value"));
    if(op==="grow")return write(`(${before.mask} << 1) | 1`,assignment("mask"));
    if(op==="clear")return write(`${before.n} & ${Number(before.n)-1}`,v.rest!=null?assignment("rest"):assignment("n"));
    if(op==="shift")return write(`${before.n} >> 1`,assignment("n"));
    if(op==="read")return write(`${v.n} & 1 = ${v.bit}`,assignment("count"));
    if(op==="bit")return integerDivision(write(`(${v.n} ÷ ${v.place}) % 2`,assignment("bit")),Number(v.n),Number(v.place));
    if(op==="double")return write(`${before.place} × 2`,assignment("place"));
    if(op==="halve")return write(`${before.n} ÷ 2`,assignment("n"));
    if(op==="loop")return test(`${v.n} > 1 and ${v.n} % 2 == 0`,Number(v.n)>1&&Number(v.n)%2===0,"Halve n","Check n","while");
    if(op==="even")return test(`${v.n} % 2 == 0`,Number(v.n)%2===0,"Add place","Skip bit");
  }
  return recordedChange();
}
