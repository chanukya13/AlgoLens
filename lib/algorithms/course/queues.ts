import {calculate,check,showBuffer,rowOf} from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,buffer,either,fixed} from "./kit.ts";

const recent=lesson({
 id:"recent-calls",name:"Number of Recent Calls",concept:"queue-fifo",description:"Each timestamp is a new request. After each arrival, count all requests in the last 3,000 milliseconds, including both endpoints and the current call.",
 constraints:["0 to 24 strictly increasing nonnegative integer timestamps.","A request exactly 3,000 ms old still counts."],returns:"One active request count per arrival in chronological order.",
 presets:[sample("Borderline",[1,100,3001,3002]),sample("Exactly 3 seconds",[1,3001]),sample("Long gap",[1,5001]),sample("Empty",[])],
 alternatives:["Expire the newest request first.","Drop calls exactly 3,000 ms old."],
 bug:fault("Expire the left boundary","check"," < "," <= ","Expire only calls strictly older than the inclusive lower limit.")
},solution("Queue with a moving front","Process requests in order and advance the front only while the oldest call has expired.",
 "O(n)","Each call arrives once and can leave the queue only once, even if many expire together.","O(1)","The original timestamps act as a queue. Two indices are enough beyond the required output.",
 [fn("recent","int[]"),length,buffer("out","out","n"),assign("init","front","0"),times("loop","i","0","n"),loop("check","a[front] < a[i] - 3000"),stmt("drop","front += 1"),close("endCheck"),stmt("answer","out[i] = i - front + 1"),close("endLoop"),ret("out"),close()],
 (a,_,bug,step,done)=>{
  const out:number[]=[],show=showBuffer(a,"out",out);
  let front=0;
  step("out","Reserve one slot per call","Keep a separate count for each arrival.",{n:a.length},
    {work:show(calculate("out = "+a.length+" slots"),{allocate:true})});
  step("init","Start at the oldest call","Timestamps arrive in increasing order.",{front},{work:show(calculate("front = 0"))});
  a.forEach((t,i)=>{
   const cutoff=t-3000,view=()=>({structure:sequence("Active calls",a.slice(front,i+1),"queue"),at:{front,i}});
   for(;;){
    const expired=bug?a[front]<=cutoff:a[front]<cutoff;
    step("check","Has the oldest call expired?",t+" − 3000 = "+cutoff+". Earlier calls have expired.",{i,front,cutoff},
     {...view(),work:show(check("while",a[front]+(bug?" ≤ ":" < ")+cutoff,expired,"Drop oldest","Count calls"),{read:[front,i]})});
    if(!expired)break;
    front++;
    step("drop","Remove the oldest call","The new front is the next call to check.",{i,front,cutoff},
     {...view(),work:show(calculate((front-1)+" + 1","front = "+front),{read:[front]})});
   }
   out.push(i-front+1);
   step("answer","Record the queue length","Include both the first valid call and this arrival.",{i,front,count:out[i]},
    {...view(),work:show(calculate(i+" − "+front+" + 1","out["+i+"] = "+out[i]),{read:[front,i],writeBuffer:i}),
     question:["How many recent calls are active?",out[i]]});
  });
  done(out,"Each count includes the current timestamp.",{front},{structure:sequence("Request counts",out),work:show(calculate("return out"))});
 }),
 method("Brute force","Recheck arrival history","Count all timestamps in range from the beginning each time.","O(n²)","The scans inspect 1 + 2 + … + n calls.","O(1)","Only indices are needed beyond the output array.",
 [fn("history","int[]"),length,buffer("out","out","n"),times("outer","i","0","n"),times("inner","j","0","i + 1"),branch("valid","a[j] >= a[i] - 3000"),stmt("add","out[i] += 1"),close("endTest"),close("endInner"),close("endOuter"),ret("out"),close()],
 (a,_,step,done)=>{
  const out=a.map(()=>0),show=showBuffer(a,"out",out);
  step("out","Reserve one count per arrival","Each query starts at index zero.",{n:a.length},
   {work:show(calculate("out = "+a.length+" slots"),{allocate:true})});
  a.forEach((t,i)=>{
   for(let j=0;j<=i;j++){
    const valid=a[j]>=t-3000;
    step("valid","Check time "+a[j],"The oldest allowed value is "+(t-3000)+".",{i,j,count:out[i]},
     {at:{i,j},work:show(check("if",a[j]+" ≥ "+(t-3000),valid,"Count call","Skip call"),{read:[j]})});
    if(valid){
     out[i]++;
     step("add","Include this call","Its timestamp is within the last three seconds.",{i,j,count:out[i]},
       {at:{i,j},work:show(calculate((out[i]-1)+" + 1","out["+i+"] = "+out[i]),{read:[j],writeBuffer:i})});
    }
   }
  });
  done(out,"Every earlier call was checked separately.",{n:a.length},{work:show(calculate("return out"))});
 }));

const ticket=lesson({
 id:"ticket-time",name:"Time Needed to Buy Tickets",concept:"queue-fifo",parameterLabel:"Person index (k)",
 description:"Each person buys one ticket per second and goes to the back if they need more. How many seconds pass before person k buys their last ticket?",
 constraints:["1 to 24 people who each need 1 to 24 tickets.","Index k starts at 0 and must identify a person in the line."],returns:"Seconds through the selected person’s final purchase.",
 presets:[sample("Round trip",[2,3,2],2),sample("Front first",[1,3],0),sample("One person",[4],0)],
 alternatives:["Stop when every person has finished.","Serve people after k once more in the final round."],
 bug:fault("Give everyone a final turn","after","i > k","i < k","Only those before k can buy in the same final round before the clock stops.")
},solution("Count turns per person","People after k have one fewer possible turn because the line stops as soon as k finishes.",
 "O(n)","A single pass adds each person's capped contribution instead of processing every ticket.","O(1)",fixed,
 [fn("tickets","int","int[] a, int k"),length,assign("init","seconds","0"),times("scan","i","0","n"),assign("limit","limit","a[k]"),branch("after","i > k"),stmt("cut","limit -= 1"),close("endTest"),stmt("add","seconds += Math.min(limit, a[i])","seconds += min(limit, a[i])","seconds += min(limit, a[i])","seconds += Math.min(limit, a[i])"),close("endScan"),ret("seconds"),close()],
 (a,k,bug,step,done)=>{
  let seconds=0;const paid:number[]=[];step("init","Count turns before the stop","Person "+k+" needs "+a[k]+" turns.",{k,seconds});
  a.forEach((x,i)=>{const limit=a[k]-Number(bug?i<k:i>k),turns=Math.min(x,limit);seconds+=turns;paid.push(turns);
   step("add","Person "+i+" buys "+turns,"They need "+x+" tickets but can take at most "+limit+" turns before we stop.",{i,k,limit,seconds},{at:{i,k},structure:sequence("Purchases by person",paid),question:["How many tickets does this person buy?",turns]});
  });done(seconds,"Each purchase takes exactly one second.",{seconds,k});
 }),
 method("Brute force","Circular queue","Buy one ticket from the front and send unfinished buyers to the back.","O(n + T)","Initialize n positions. Each of T ticket purchases uses constant-time circular queue operations.","O(n)","Two buffers track the remaining requests and the queue of at most n buyers.",
 [fn("simulate","int","int[] a, int k"),length,buffer("copy","left","n"),buffer("allocate","q","n"),times("setup","i","0","n"),stmt("value","left[i] = a[i]"),stmt("enqueue","q[i] = i"),close("endSetup"),
 assign("head","front","0"),assign("tail","back","0"),assign("init","seconds","0"),loop("loop","left[k] > 0"),assign("first","p","q[front]"),stmt("advance","front = (front + 1) % n"),stmt("buy","left[p] -= 1"),stmt("tick","seconds += 1"),branch("more","left[p] > 0"),stmt("return","q[back] = p"),stmt("move","back = (back + 1) % n"),close("endTest"),close("endLoop"),ret("seconds"),close()],
 (a,k,step,done)=>{
  const q:number[]=[],left:number[]=[];let seconds=0;
  const tickets=(write?:number)=>rowOf("left",left,{size:a.length,write});
  const view=(write?:number)=>({buffers:[tickets(write)],structure:sequence("Queue · person indices",q,"queue")});
  step("copy","Allocate the remaining tickets","Each slot belongs to one person.",{n:a.length},{buffers:[{...tickets(),allocate:true}]});
  step("allocate","Create an empty queue","People join in input order.",{n:a.length},view());
  a.forEach((x,i)=>{
   left.push(x);
   step("value","Copy "+x+" tickets","Store this person's remaining purchases.",{i},{...view(i),at:{i}});
   q.push(i);
   step("enqueue","Enqueue person "+i,"The queue holds person indices.",{i,size:q.length},{...view(),at:{i}});
  });
  step("init","Start the clock","The front person buys first.",{k,seconds},view());
  while(left[k]){
   const p=q.shift()!;
   step("first","Serve person "+p,"Read the front index and take that person out of the waiting line.",{p,k,seconds},{...view(),at:{p}});
   left[p]--;
   step("buy","Sell one ticket","Only this person's remaining count changes.",{p,k,remaining:left[p]},{...view(p),at:{p}});
   seconds++;
   step("tick","Advance the clock","One purchase consumes one second.",{k,p,seconds,remaining:left[p]},{...view(),at:{p},question:either("Will this person return to the line?",left[p]>0)});
   step("more","Are any tickets left?",left[p]?"Wait for another turn.":"This person is finished.",{p,k,remaining:left[p]},view());
   if(left[p]){q.push(p);step("return","Rejoin at the back","Everyone already waiting gets a turn first.",{p,k,seconds},view());}
  }done(seconds,"Person "+k+" just finished.",{k,seconds},view());
 }));
export const queues=[recent,ticket];
