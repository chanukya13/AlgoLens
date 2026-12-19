import {exercise,fn,stmt,assign,ret,branch,times,loop,close,length,stringLength,sample,sequence,fault,nodeLinks} from "./kit.ts";

const brackets=exercise({
 id:"balanced-parentheses",name:"Balanced Parentheses",description:"Check whether every opening parenthesis is closed in the correct order. A closing parenthesis needs a matching opening one before it. The empty string is balanced.",
 constraints:["0 to 24 characters","Only ( and ) are allowed."],returns:"true when every pair matches, otherwise false.",
 presets:[sample("Nested","(())()"),sample("Unclosed","(()"),sample("Early close",")("),sample("Empty string","")],
 intuition:"The stack holds the indices of the opening parentheses still waiting for a match.",concept:"stack-lifo",
 time:"O(n)",space:"O(n)",complexityNote:"Push or pop once per character. A string of opening parentheses can fill the stack with n indices.",
 technique:"Match each close with the latest unmatched open.",alternatives:["Match a closing bracket with any later opening bracket.","Check only the total length."],
 rows:[fn("balanced","boolean","String s"),stringLength,stmt("init","Deque<Integer> stack = new ArrayDeque<>()","stack = []","vector<int> stack","const stack = []"),times("loop","i","0","n"),
 branch("check","s.charAt(i) == '('","s[i] == '('","s[i] == '('","s[i] === '('"),
 stmt("push","stack.push(i)","stack.append(i)","stack.push_back(i)","stack.push(i)"),stmt("skip","continue"),close("ifEnd"),
 branch("empty","stack.isEmpty()","not stack","stack.empty()","stack.length === 0"),ret("false","reject","False"),close("emptyEnd"),
 stmt("pop","stack.pop()","stack.pop()","stack.pop_back()","stack.pop()"),close("loopEnd"),
 ret("stack.isEmpty()","done","not stack","stack.empty()","stack.length === 0"),close()],
 bug:{label:"Ignore unmatched opening brackets",line:"done",change:(_,lang)=>lang==="python"?"return True":"return true;",explanation:"A nonempty stack means at least one opening bracket remains unmatched. Check the stack before returning."}
},(a,_,bug,emit,done)=>{
 const stack:number[]=[];const frame=()=>sequence("Unmatched opening indices",stack,"stack");
 emit("init","Start with no pending brackets","Store the index of each opening parenthesis.",{size:0},{structure:frame()});
 for(let i=0;i<a.length;i++){
  const open=a[i]===40;
  emit("check",open?"Read an opening parenthesis":"Read a closing parenthesis",open?"A new pair begins here.":"This bracket needs a previous opening bracket.",{i,size:stack.length},{at:{i},structure:frame(),question:["Will this bracket open a new pair? Enter 1 for yes, 0 for no.",Number(open)]});
  if(open){stack.push(i);emit("push","Push index "+i,"The most recent open will be matched first.",{i,size:stack.length},{at:{i},structure:frame()});}
  else if(!stack.length)return done("false","A closing bracket has no preceding open.",{i,size:0},{at:{i},structure:frame()},"reject");
  else{const j=stack.pop()!;emit("pop","Match indices "+j+" and "+i,"Remove the latest unmatched open.",{i,size:stack.length},{at:{open:j,close:i},kind:"found",structure:frame(),question:["Which opening index will be removed?",j]});}
 }
 done(String(bug||!stack.length),stack.length?"Some opens never closed.":"Every bracket has a matching partner.",{size:stack.length},{structure:frame()});
});

const greater=exercise({
 id:"next-greater",name:"Next Greater Element",description:"For each position, find the first strictly larger value to its right. Return −1 at positions with no larger neighbor to the right.",
 constraints:["0 to 24 integers","Equal values do not qualify as greater."],returns:"An array of next greater values in the original order.",
 difficulty:"Intermediate",presets:[sample("Rising and falling",[4,5,2,8,6]),sample("Equal values",[2,2]),sample("Descending",[9,7,5]),sample("Empty array",[])],
 intuition:"The unresolved indices form a stack whose values are nonincreasing from bottom to top.",concept:"stack-lifo",
 time:"O(n)",space:"O(n)",complexityNote:"Each index is pushed and removed at most once. Together the stack and output grow linearly.",
 technique:"Pop unresolved indices when a strictly greater value arrives.",alternatives:["Sort the array before looking to the right.","Take the maximum anywhere to the right regardless of order."],
 rows:[fn("nextGreater","int[]"),length,
 stmt("init","int[] out = new int[n]; Arrays.fill(out, -1)","out = [-1] * n","vector<int> out(n, -1)","const out = Array(n).fill(-1)"),
 stmt("stack","Deque<Integer> stack = new ArrayDeque<>()","stack = []","vector<int> stack","const stack = []"),times("loop","i","0","n"),
 loop("compare","!stack.isEmpty() && a[stack.peek()] < a[i]","stack and a[stack[-1]] < a[i]","!stack.empty() && a[stack.back()] < a[i]","stack.length && a[stack[stack.length - 1]] < a[i]"),
 stmt("resolve","out[stack.pop()] = a[i]","out[stack.pop()] = a[i]","out[stack.back()] = a[i]; stack.pop_back()","out[stack.pop()] = a[i]"),close("whileEnd"),
 stmt("push","stack.push(i)","stack.append(i)","stack.push_back(i)","stack.push(i)"),close("loopEnd"),ret("out"),close()],
 bug:fault("Accept an equal value","compare"," < "," <= ","Equality cannot resolve a strictly greater search. Leave equal values on the stack.")
},(a,_,bug,emit,done)=>{
 const s:number[]=[],out=a.map(()=>-1);const frame=()=>({...sequence("Waiting indices",s,"stack")!,output:[...out]});
 emit("init","Fill the answers with −1","Unresolved positions keep this value unless a larger element appears.",{n:a.length},{structure:sequence("Next greater values",out)});
 emit("stack","Create the stack","Wait for a greater value before resolving each index.",{size:0},{structure:frame()});
 for(let i=0;i<a.length;i++){
  while(s.length){
   const j=s.at(-1)!,resolve=bug?a[j]<=a[i]:a[j]<a[i];
   emit("compare","Compare "+a[j]+" with "+a[i],resolve?"The stack top can be resolved.":"Stop because this element cannot resolve the top.",{i,top:j},{at:{top:j,i},kind:"compare",structure:frame(),question:["Will this top be removed? Enter 1 for yes, 0 for no.",Number(resolve)]});
   if(!resolve)break;
   s.pop();out[j]=a[i];emit("resolve","Set output["+j+"] to "+a[i],"This is the first qualifying value to its right.",{i,j},{at:{j,i},structure:frame()});
  }
  s.push(i);emit("push","Keep index "+i+" pending","The current element still needs its own answer.",{i,size:s.length},{at:{i},structure:frame(),question:["Which index is pushed next?",i]});
 }
 done(out,"Any remaining stack entry has no greater element on its right.",{remaining:s.length},{structure:frame()});
});

function queue(remove:boolean){
 const name=remove?"lastRemaining":"rotateQueue";
 const rotation=stmt("rotate","q.addLast(q.removeFirst())","q.append(q.popleft())","q.push_back(q.front()); q.pop_front()","q.push(q.shift())");
 return exercise({
 id:remove?"last-remaining":"rotate-queue",name:remove?"Last Person in Line":"Rotate a Queue",
 description:remove?"People stand in a queue. Count from 1 at the front, moving each person you count to the back. Remove the kth person instead of moving them. Restart the count until only one person remains.":"Move the front item to the rear exactly k times. Return the final queue from front to back. An empty queue stays empty.",
 constraints:remove?["1 to 24 people, given by their integer IDs","1 ≤ k ≤ 24. Restart at 1 after each removal."]:["0 to 24 integer values","0 ≤ k ≤ 24. Rotations can exceed the queue length."],
 returns:remove?"The ID of the last person in the queue.":"The queue in its new order.",
 parameterLabel:remove?"Counting interval (k)":"Rotations (k)",difficulty:remove?"Intermediate":"Beginner",
 presets:remove?[sample("Count by two",[1,2,3,4,5],2),sample("Remove front",[7,8,9],1),sample("One person",[6],3)]:[sample("Two rotations",[1,2,3,4],2),sample("No rotations",[2,3],0),sample("Wrap around",[1,2,3],4),sample("Empty queue",[],4)],
 intuition:"Moving the front item to the rear preserves the relative order of everyone else.",concept:"queue-fifo",
 time:remove?"O(nk)":"O(n + k)",space:"O(n)",complexityNote:(remove?"Each of n − 1 rounds performs k queue operations.":"Build the queue in n operations, then rotate it k times.")+" These bounds assume a deque. JavaScript’s array shift may take linear time per removal.",
 technique:remove?"Rotate k − 1 times, then remove the front item.":"Dequeue from the front and enqueue at the back.",
 alternatives:["Sort the IDs before each move.","Always take the rear item and put it back at the rear."],
 rows:[fn(name,remove?"int":"int[]","int[] a, int k"),
 stmt("init","Deque<Integer> q = new ArrayDeque<>(); for (int x : a) q.addLast(x)","from collections import deque; q = deque(a)","deque<int> q(a.begin(), a.end())","const q = [...a]"),
 ...remove?[loop("round","q.size() > 1","len(q) > 1","q.size() > 1","q.length > 1")]:[branch("empty","q.isEmpty()","not q","q.empty()","!q.length"),ret("new int[0]","emptyReturn","[]","{}","[]"),close("emptyEnd")],
 times("loop","i","0",remove?"k - 1":"k"),rotation,close("loopEnd"),
 ...remove?[stmt("remove","q.removeFirst()","q.popleft()","q.pop_front()","q.shift()"),close("roundEnd"),ret("q.getFirst()","done","q[0]","q.front()","q[0]")]:[ret("q.stream().mapToInt(Integer::intValue).toArray()","done","list(q)","vector<int>(q.begin(), q.end())","q")],close()],
 bug:remove?fault("Count one extra person","loop","k - 1","k","The kth person should be removed. Only k − 1 people go to the back first."):fault("Rotate once too often","loop","k","k + 1","The loop must perform precisely k rotations, including zero when k is zero.")
 },(a,k,bug,emit,done)=>{
  const q:number[]=[],frame=()=>sequence("Queue · front on the left",q,"queue");let moves=0;
  emit("init","Create the queue","Start empty. Read the input from left to right.",{k,size:0,moves},{structure:frame()});
  a.forEach((x,i)=>{
   q.push(x);
   emit("init","Enqueue "+x,"Append to the rear. Earlier entries remain ahead of this one.",{k,i,size:q.length,moves},{at:{i},structure:frame()});
  });
  if(!q.length)return done([],"An empty queue has no item to move.",{k,size:0},{structure:frame()},"emptyReturn");
  while(remove?q.length>1:true){
   for(let i=0;i<k-Number(remove)+Number(bug);i++){
    const x=q.shift()!;q.push(x);moves++;
    emit("rotate","Move "+x+" to the rear","A queue removes the oldest waiting item first.",{k,i,moves,size:q.length},{structure:frame(),question:["Which value will move to the back?",x]});
   }
   if(!remove)break;
   const x=q.shift()!;emit("remove","Remove "+x,"The count reached its limit. Start the next round at the new front.",{k,moves,size:q.length},{structure:frame(),question:["Which person will leave the queue?",x]});
  }
  done(remove?q[0]:q,remove?"Only one person remains.":"Read the rotated queue from front to back.",{k,moves,size:q.length},{structure:frame()});
 });
}

const listLength=exercise({
 id:"list-length",name:"Count Linked List Nodes",description:"Given the head of a singly linked list, follow each next reference until it is null. Count every node, including nodes that carry the same value.",
 constraints:["0 to 24 nodes in a chain without cycles","The first value is the head. The last node points to null."],returns:"The number of nodes. An empty list has length 0.",
 presets:[sample("Four nodes",[10,20,30,40]),sample("Repeated values",[7,7,7]),sample("Empty list",[])],
 intuition:"The count is the number of nodes visited before the current reference.",concept:"linked-list-pointers",
 time:"O(n)",space:"O(1)",complexityNote:"Visit every node once with a counter and a reference. The input list already exists.",
 technique:"Follow next once per node and count visits.",alternatives:["Stop when a node value repeats.","Count only the non-null links."],
 rows:[fn("listLength","int","Node head"),assign("init","count","0"),loop("loop","head != null","head is not None","head != nullptr"),
 stmt("count","count += 1"),stmt("advance","head = head.next","head = head.next","head = head->next"),close("loopEnd"),ret("count"),close()],
 bug:fault("Count the null terminator","init","0","1","The end marker is not a node. A list with no head must count as zero.")
},(a,_,bug,emit,done)=>{
 const structure=nodeLinks(a);let count=Number(bug);
 emit("init","Start at the head","No nodes have been visited yet.",{count,head:a.length?0:"null"},{structure,at:a.length?{head:0}:{} });
 for(let i=0;i<a.length;i++){
  emit("count","Count node "+i,"Each node contributes one, even when values repeat.",{count:++count,head:i},{at:{head:i},structure,question:["What will the node count become?",count]});
  emit("advance","Follow the next link","Move to the next node or stop at null.",{count,head:i+1<a.length?i+1:"null"},{at:i+1<a.length?{head:i+1}:{},structure});
 }
 done(count,"The traversal is complete at null.",{count,head:"null"},{structure});
});

const middle=exercise({
 id:"list-middle",name:"Find the Middle Node",description:"Return the value of the middle node in a singly linked list. If the list has an even number of nodes, choose the second of its two middle nodes. Can you do it in one pass?",
 constraints:["1 to 24 nodes in a chain without cycles","Values are given from head to tail. Duplicates are allowed."],returns:"The value at zero-based position floor(length / 2).",
 presets:[sample("Odd length",[4,8,12,16,20]),sample("Two middle nodes",[10,20,30,40]),sample("One node",[7])],
 intuition:"The fast reference advances twice as far as the slow reference.",concept:"linked-list-pointers",
 time:"O(n)",space:"O(1)",complexityNote:"At most half as many iterations as nodes are needed. Only two moving references are stored.",
 technique:"Move one reference twice as fast as the other.",alternatives:["Stop as soon as a value repeats.","Follow only the first next link."],
 rows:[fn("middleValue","int","Node head"),stmt("init","Node slow = head, fast = head","slow = fast = head","Node *slow = head, *fast = head","let slow = head, fast = head"),
 loop("loop","fast != null && fast.next != null","fast is not None and fast.next is not None","fast != nullptr && fast->next != nullptr"),
 stmt("slow","slow = slow.next","slow = slow.next","slow = slow->next"),stmt("fast","fast = fast.next.next","fast = fast.next.next","fast = fast->next->next"),close("loopEnd"),ret("slow.value","done","slow.value","slow->value"),close()],
 bug:{label:"Return the head value",line:"done",change:s=>s.replace("slow","head"),explanation:"The starting node stays fixed. Return the value at slow after the fast reference reaches the end."}
},(a,_,bug,emit,done)=>{
 const structure=nodeLinks(a);let slow=0,fast=0;const state=()=>({slow,fast:fast<a.length?fast:"null"});const at=():Record<string,number>=>fast<a.length?{slow,fast}:{slow};
 emit("init","Start together at the head","Both references initially point to node 0.",state(),{at:at(),structure});
 while(fast+1<a.length){
  slow++;emit("slow","Move slow one node","Slow will have covered half the distance after fast moves.",state(),{at:at(),structure,question:["Which node index will slow reach?",slow]});
  fast+=2;emit("fast","Move fast two nodes","If fast reaches null or the last node, slow is at the required middle.",state(),{at:at(),structure});
 }
 const selected=bug?0:slow;done(a[selected],"The second middle is chosen for even lengths.",{...state(),selected},{at:{selected},kind:"found",structure});
});
export const structures=[brackets,greater,queue(false),queue(true),listLength,middle];
