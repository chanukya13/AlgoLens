import {rowOf} from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,nodeLinks,either,fixed,vector,plus,boolReturn,reverseLoop,type Frame} from "./kit.ts";

const pair=lesson({
 id:"two-sum",name:"Two Sum",concept:"hash-table",parameterLabel:"Target sum",description:"Find two different positions whose values add up to the target. Return the pair with the earliest second index, then the earliest first index.",
 constraints:vector,returns:"The two zero-based indices in increasing order, or [] when no pair exists.",
 presets:[sample("Unsorted",[3,2,4,5],6),sample("Duplicate",[3,3],6),sample("Missing",[1,2],2),sample("Empty",[],0)],
 alternatives:["Use the same position twice.","Search for target plus the current value."],
 bug:fault("Look up the wrong partner","need"," - a[j]"," + a[j]","The partner plus the current value must equal target. Subtract the current value.")
},solution("First index by value","Look up the missing partner before recording this index, so a position cannot pair with itself.",
 "O(n) average","Each position needs a constant number of average constant-time map lookups or inserts.","O(n)","Each distinct value may need its own map entry.",
 [fn("twoSum","int[]","int[] a, int target"),length,stmt("init","Map<Long,Integer> first = new HashMap<>()","first = {}","unordered_map<long long,int> first","const first = new Map()"),times("scan","j","0","n"),
 stmt("need","long need = (long) target - a[j]","need = target - a[j]","long long need = (long long) target - a[j]","const need = target - a[j]"),
 branch("match","first.containsKey(need)","need in first","first.count(need)","first.has(need)"),
 ret("new int[]{first.get(need), j}","hit","[first[need], j]","{first[need], j}","[first.get(need), j]"),close("endTest"),
 stmt("put","first.putIfAbsent((long) a[j], j)","first.setdefault(a[j], j)","first.emplace(a[j], j)","if (!first.has(a[j])) first.set(a[j], j)"),close("endScan"),ret("new int[]{}","done","[]","{}","[]"),close()],
 (a,target,bug,step,done)=>{
  const map=new Map<number,number>(),view=()=>({structure:sequence("Value → first index",[...map.values()],"table",[...map.keys()].map(String))});
  step("init","Start an empty map","Only earlier positions are eligible partners.",{target},view());
  for(let j=0;j<a.length;j++){
   const need=target+(bug?1:-1)*a[j];step("need","Look for "+need,"A partner must complete the target "+target+" with "+a[j]+".",{j,target,need},{...view(),at:{j},question:["Which value will we look up?",need]});
   const i=map.get(need);if(i!==undefined)return done([i,j],"Both positions are different and their values supply the pair.",{i,j,target},{...view(),mark:[i,j],kind:"found"},"hit");
   if(!map.has(a[j]))map.set(a[j],j);
   step("put","Remember the earliest index","Preserve the first occurrence when a value repeats.",{j,need,target},{...view(),at:{j}});
  }done([],"No position had a matching earlier partner.",{target},view());
 }),
 method("Brute force","All earlier partners","For each second index try the previous positions in order.","O(n²)","Testing all earlier partners takes up to n(n − 1)/2 comparisons.","O(1)",fixed,
 [fn("pairs","int[]","int[] a, int target"),length,times("outer","j","0","n"),times("inner","i","0","j"),branch("test",...plus("a[i]","a[j]").map(x=>x+" == target") as [string,string,string,string]),ret("new int[]{i, j}","hit","[i, j]","{i, j}","[i, j]"),close("endTest"),close("endInner"),close("endOuter"),ret("new int[]{}","done","[]","{}","[]"),close()],
 (a,target,step,done)=>{
  step("length","Pair each entry with earlier ones","The order ensures the earliest second index wins.",{target,n:a.length});
  for(let j=0;j<a.length;j++)for(let i=0;i<j;i++){
   const sum=a[i]+a[j];step("test","Compare the pair","Check whether "+sum+" equals "+target+".",{i,j,sum,target},{at:{i,j},kind:"compare"});
   if(sum===target)return done([i,j],"This is the first qualifying pair.",{i,j},{},"hit");
  }done([],"All pairs failed the sum test.",{target});
 }));

const nodes=["0 to 24 nodes in an acyclic singly linked list.","Enter the values from head to tail. Values can repeat."];
const node=(id:string,name:string,x:string)=>stmt(id,"Node "+name+" = "+x,name+" = "+x.replace("null","None"),"Node* "+name+" = "+x.replace("null","nullptr"),"let "+name+" = "+x);
const forward=(name:string,id:string)=>stmt(id,name+" = "+name+".next",name+" = "+name+".next",name+" = "+name+"->next",name+" = "+name+".next");
const walk=(id:string,name:string)=>loop(id,name+" != null",name+" is not None",name+" != nullptr",name+" != null");
function frame(a:readonly number[],at:Record<string,number>):Frame{return {at,structure:nodeLinks(a)};}
function retained(a:number[],kept:number[],at:Record<string,number>):Frame{
 return {at,structure:{kind:"list",label:"Retained nodes",items:a.map((value,i)=>{
  const pos=kept.indexOf(i);return {label:"node "+i,value,next:pos===-1?"removed":pos===kept.length-1?"null":"node "+kept[pos+1]};
 })}};
}
const remove=lesson({
 id:"remove-list-value",name:"Remove Linked List Elements",concept:"linked-list-pointers",parameterLabel:"Value to remove",
 description:"Delete all nodes with a given value. The head can change, and consecutive matches all need to be removed.",
 constraints:nodes,returns:"The remaining list in its original order, or [] if all nodes were removed.",
 presets:[sample("Consecutive",[6,1,6,6,2],6),sample("Head only",[1],1),sample("Empty",[],0)],
 alternatives:["Advance past a matching successor after deleting it.","Assume the first node is always kept."],
 bug:fault("Skip nonmatches instead","test"," == "," != ","Check the next node's value against the removal target. Keep every other value.")
},solution("Bypass matching nodes","Trim matching heads first. When a successor matches, link around it and check the new successor.",
 "O(n)","Each move advances to a survivor or removes one node, at most n operations in total.","O(1)","Only the head and a cursor are needed. The links belong to the input list.",
 [fn("remove","Node","Node head, int target"),loop("heads","head != null && head.value == target","head is not None and head.value == target","head && head->value == target","head && head.value == target"),forward("head","trim"),close("endHeads"),node("init","p","head"),loop("scan","p != null && p.next != null","p is not None and p.next is not None","p && p->next","p && p.next"),
 branch("test","p.next.value == target","p.next.value == target","p->next->value == target","p.next.value == target"),
 stmt("skip","p.next = p.next.next","p.next = p.next.next","p->next = p->next->next","p.next = p.next.next"),stmt("again","continue"),close("endTest"),forward("p","move"),close("endScan"),ret("head"),close()],
 (a,target,bug,step,done)=>{
  const kept=a.map((_,i)=>i);step("heads","Inspect the head first","A matching head has no predecessor to redirect.",{target},frame(a,{}));
  while(kept.length&&a[kept[0]]===target){kept.shift();step("trim","Move the head forward","The old head is no longer reachable from the list.",{target,head:kept[0]??null},{...retained(a,kept,{}),question:["How many nodes are still reachable?",kept.length]});}
  for(let k=0;k+1<kept.length;){
   const p=kept[k],next=kept[k+1],drop=(a[next]===target)!==bug;
   step("test","Check the next node","Use the current link to inspect its successor.",{target,p,next},{...retained(a,kept,{p,next}),question:either("Should we remove the successor?",drop)});
   if(drop)kept.splice(k+1,1);else k++;
   step(drop?"skip":"move",drop?"Bypass this node":"Advance the cursor",drop?"Stay here in case another match follows.":"A surviving node can act as the next predecessor.",{p:kept[k],target},retained(a,kept,{p:kept[k]}));
  }done(kept.map(i=>a[i]),"Follow the remaining links from the new head.",{head:kept[0]??null},retained(a,kept,{}));
 }),
 method("Baseline","Store survivors","Save references to the surviving nodes, then rebuild their links in order.","O(n)","Scan n nodes and relink at most n nodes.","O(n)","The buffer may hold references to all n nodes.",
 [fn("keep","Node","Node head, int target"),stmt("init","List<Node> kept = new ArrayList<>()","kept = []","vector<Node*> kept","const kept = []"),walk("scan","head"),branch("test","head.value != target","head.value != target","head->value != target","head.value != target"),stmt("add","kept.add(head)","kept.append(head)","kept.push_back(head)","kept.push(head)"),close("endTest"),forward("head","move"),close("endScan"),
 stmt("size","int n = kept.size()","n = len(kept)","int n = (int)kept.size()","const n = kept.length"),reverseLoop("back","i","n - 1"),stmt("set","kept.get(i).next = head","kept[i].next = head","kept[i]->next = head","kept[i].next = head"),stmt("link","head = kept.get(i)","head = kept[i]","head = kept[i]","head = kept[i]"),close("endBack"),ret("head"),close()],
 (a,target,step,done)=>{
  const kept:number[]=[];
  const buffer=(write?:number)=>[rowOf("kept",kept,{write})];
  step("init","Collect surviving nodes","Keep references instead of copying values.",{target},{...frame(a,{}),buffers:buffer()});
  a.forEach((v,i)=>{if(v!==target)kept.push(i);step(v===target?"test":"add","Inspect node "+i,"Only references to nonmatching nodes enter the buffer.",{target,saved:kept.length},{...frame(a,{head:i}),buffers:buffer(v===target?undefined:kept.length-1)});});
  for(let i=kept.length-1;i>=0;i--)step("link","Attach node "+kept[i],"Prepending survivors in reverse order restores their original order.",{i,head:kept[i]},{...retained(a,kept.slice(i),{head:kept[i]}),buffers:buffer()});
  done(kept.map(i=>a[i]),"Return the rebuilt head.",{head:kept[0]??null},{...retained(a,kept,{}),buffers:buffer()});
 }));

const palindrome=lesson({
 id:"list-palindrome",name:"Palindrome Linked List",concept:"linked-list-pointers",
 description:"Decide whether a singly linked list reads the same from either end. You can move along next links only. Leave the original links unchanged.",
 constraints:nodes,returns:"true if all mirrored values match. Empty and one-node lists qualify.",
 presets:[sample("Even",[1,2,2,1]),sample("Odd",[7,9,7]),sample("Mismatch",[1,2]),sample("Empty",[])],
 alternatives:["Compare each node only with its next neighbor.","Compare node references instead of their values."],
 bug:fault("Ignore the outermost pair","start","l = 0","l = 1","The head and tail are the first mirrored pair. Starting at 1 can miss a mismatch.")
},solution("Buffer the values","Copy the values into an indexed list so each mirrored pair is available immediately.",
 "O(n)","A single traversal plus at most n/2 comparisons is linear.","O(n)","The array stores one value per node so the input list stays unchanged.",
 [fn("palList","boolean","Node head"),stmt("init","List<Integer> a = new ArrayList<>()","a = []","vector<int> a","const a = []"),walk("scan","head"),stmt("add","a.add(head.value)","a.append(head.value)","a.push_back(head->value)","a.push(head.value)"),forward("head","move"),close("endScan"),
 assign("start","l","0"),stmt("right","int r = a.size() - 1","r = len(a) - 1","int r = (int)a.size() - 1","let r = a.length - 1"),loop("pair","l < r"),branch("test","!a.get(l).equals(a.get(r))","a[l] != a[r]","a[l] != a[r]","a[l] != a[r]"),boolReturn(false,"fail"),close("endTest"),stmt("inc","l += 1"),stmt("dec","r -= 1"),close("endPair"),boolReturn(true),close()],
 (a,_,bug,step,done)=>{
  const values:number[]=[];
  const show=(at:Record<string,number>,write?:number)=>({...frame(a,at),buffers:[rowOf("a",values,{write,read:at.l===undefined?[]:[at.l,at.r]})]});
  step("init","Begin at the head","A next link alone cannot take us backward.",{size:0},show({}));
  a.forEach((x,i)=>{values.push(x);step("add","Save "+x,"Indexed values make the reverse direction accessible.",{i,saved:values.join(", ")},show({head:i},i));});
  for(let l=bug?1:0,r=a.length-1;l<r;l++,r--){
   const same=values[l]===values[r];step("test","Compare "+a[l]+" with "+a[r],"Compare values, even though the nodes themselves are different.",{l,r},{...show({l,r}),question:either("Do these values match?",same)});
   if(!same)return done("false","One pair disagrees.",{l,r},show({l,r}),"fail");
  }done("true","All mirrored pairs agree.",{size:a.length},show({}));
 },"Optimal time"),
 method("Optimal space","Repeated walks","Walk from the head again to reach each mirrored partner.","O(n²)","Up to n/2 walks each cross at least half of the list.","O(1)","A few node references and counters replace the value buffer.",
 [fn("walkPairs","boolean","Node head"),assign("init","n","0"),node("first","p","head"),walk("count","p"),stmt("inc","n += 1"),forward("p","advance"),close("endCount"),stmt("reset","p = head"),assign("start","i","0"),loop("pairs","2 * i < n - 1"),node("right","q","head"),times("walk","j","0","n - i - 1"),forward("q","move"),close("endWalk"),branch("test","p.value != q.value","p.value != q.value","p->value != q->value","p.value != q.value"),boolReturn(false,"fail"),close("endTest"),forward("p","next"),stmt("grow","i += 1"),close("endPairs"),boolReturn(true),close()],
 (a,_,step,done)=>{
  const n=a.length;step("init","Measure the list first","A mirror position depends on the length.",{n:0},frame(a,{}));
  a.forEach((_,p)=>step("inc","Count this node","Follow one link per node.",{n:p+1},frame(a,{p})));
  for(let i=0;2*i<n-1;i++){const q=n-1-i;
   for(let j=1;j<=q;j++)step("move","Walk to the partner","Without a previous link the search restarts from the head.",{i,j,n},frame(a,{p:i,q:j}));
   step("test","Compare the two nodes","Mirrored positions should agree.",{i,q,n},frame(a,{p:i,q}));
   if(a[i]!==a[q])return done("false","The values differ.",{i,q},frame(a,{p:i,q}),"fail");
  }done("true","Each pair agreed.",{n},frame(a,{}));
 }));
export const links=[pair,remove,palindrome];
