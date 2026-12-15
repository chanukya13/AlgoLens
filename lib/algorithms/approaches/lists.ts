import { method, fn, stmt, ret, loop, close, branch, nodeLinks, assign, row } from "./kit.ts";

const advance=stmt("advance","head = head.next","head = head.next","head = head->next");
const walk=loop("walk","head != null","head is not None","head != nullptr");
const collect=[
 stmt("init","List<Node> nodes = new ArrayList<>()","nodes = []","vector<Node*> nodes","const nodes = []"),
 walk,stmt("save","nodes.add(head)","nodes.append(head)","nodes.push_back(head)","nodes.push(head)"),advance,close("walkEnd")
];
export function storeNodes(middle:boolean){
 return method("Brute force","Store node references",
  middle?"Copy references into a list, then jump to the middle index.":"Keep every node reference and read the collection’s size at the end.",
  "O(n)","Follow n links once. Appending is amortized constant time and the final lookup takes one operation.",
  "O(n)","All n node references are stored at the same time.",
  [fn(middle?"middleStored":"countStored","int","Node head"),...collect,
   middle?ret("nodes.get(nodes.size() / 2).value","done","nodes[len(nodes) // 2].value","nodes[nodes.size() / 2]->value","nodes[Math.floor(nodes.length / 2)].value"):
   ret("nodes.size()","done","len(nodes)","(int)nodes.size()","nodes.length"),close()],
  (a,_,step,done)=>{
   const structure=nodeLinks(a);
   step("init","Create an empty list","Save a reference for each node, even if values repeat.",{stored:0},{structure});
   for(let i=0;i<a.length;i++){
    step("save","Save node "+i,"The collection now contains every reference up to this node.",{head:i,stored:i+1},{structure,at:{head:i},question:["How many references will be stored?",i+1]});
    step("advance","Follow the next reference","Stop after the last node points to null.",{head:i+1<a.length?i+1:"null",stored:i+1},{structure,at:i+1<a.length?{head:i+1}:{}});
   }
   const index=Math.floor(a.length/2);
   done(middle?a[index]:a.length,middle?"Integer division selects the second middle for even lengths.":"The collection size equals the number of nodes.",{stored:a.length},{structure,at:middle?{selected:index}:{},kind:"found"});
  });
}
export const recursiveLength=method("Alternative","Recursive count","Return 1 plus the length of the remaining list. The base case is a null head.",
 "O(n)","Each node creates one call. After the null call, each of the n calls adds one.",
 "O(n)","At the deepest point, n calls are waiting for their answers. A long chain may exhaust the call stack.",
 [fn("countNodes","int","Node head"),branch("test","head == null","head is None","head == nullptr"),ret("0","base"),close("ifEnd"),
 ret("1 + countNodes(head.next)","done","1 + countNodes(head.next)","1 + countNodes(head->next)"),close()],
 (a,_,step,done)=>{
  const structure=nodeLinks(a);
  for(let i=0;i<a.length;i++){
   step("test","Visit node "+i,"The head is present, so count it once.",{head:i,depth:i+1},{structure,at:{head:i}});
   step("done","Ask for the remaining length","This call waits for the next node’s answer before it can add 1.",{head:i,waiting:i+1},{structure,at:{head:i},question:["How many calls will now be waiting?",i+1]});
  }
  if(!a.length)return done(0,"A null head represents an empty list.",{head:"null",length:0},{structure},"base");
  step("base","Return 0 for null","No nodes remain. Now return through the waiting calls.",{head:"null",returned:0},{structure});
  for(let i=a.length-1;i>0;i--)step("done","Return "+(a.length-i),"Add 1 for this node to the length from the next call.",{head:i,returned:a.length-i},{structure,at:{head:i},question:["What length will this call return?",a.length-i]});
  done(a.length,"The first call includes every node exactly once.",{head:0,returned:a.length},{structure,at:{head:0}});
 });
export const twoPassMiddle=method("Better","Count, then walk","Count the nodes, return to the head and follow exactly half as many links.",
 "O(n)","The two passes cost n + floor(n/2) link traversals. Removing the constant factor leaves linear time.",
 "O(1)","Keep the original head, one cursor and two counters regardless of list length.",
 [fn("middleTwice","int","Node head"),stmt("init","Node p = head","p = head","Node* p = head","let p = head"),assign("size","size","0"),
 loop("walk","p != null","p is not None","p != nullptr"),stmt("count","size += 1"),stmt("advance","p = p.next","p = p.next","p = p->next"),close("walkEnd"),
 row("half","for (int i = 0; i < size / 2; i++) {","for i in range(size // 2):","for (int i = 0; i < size / 2; i++) {","for (let i = 0; i < Math.floor(size / 2); i++) {"),
 stmt("jump","head = head.next","head = head.next","head = head->next"),close("halfEnd"),ret("head.value","done","head.value","head->value"),close()],
 (a,_,step,done)=>{
  const structure=nodeLinks(a),size=a.length,half=Math.floor(size/2);
  step("init","Keep the original head","A separate cursor counts nodes without losing the start.",{head:0,p:0},{at:{p:0},structure});
  for(let i=0;i<size;i++)step("count","Count node "+i,"Include this node once and follow its next reference.",{p:i,size:i+1},{at:{p:i},structure,question:["How many nodes have we counted after this step?",i+1]});
  step("half","Start again at the head","Half of "+size+" rounded down gives index "+half+".",{head:0,size,half},{at:{head:0},structure});
  for(let i=1;i<=half;i++)step("jump","Advance to node "+i,"Follow one link toward position "+half+".",{head:i,size,half},{at:{head:i},structure});
  done(a[half],"This is the middle position counted from index 0.",{head:half,size},{at:{head:half},structure,kind:"found"});
 });
export const stackedReverse=method("Brute force","Stack of nodes","Store the nodes in order, then pop them from the back to form the reversed list. This baseline uses extra space.",
 "O(n)","Each node is pushed once and popped once. Each link is set a constant number of times.",
 "O(n)","The stack holds all n original node references before the first pop. This misses the constant-space follow-up.",
 [row("signature","static Node reverseStack(Node head) {","def reverseStack(head):","Node* reverseStack(Node* head) {","function reverseStack(head) {"),
 ...collect.slice(0,-1),
 stmt("detach","nodes.get(nodes.size() - 1).next = null","nodes[-1].next = None","nodes.back()->next = nullptr","nodes[nodes.length - 1].next = null"),
 close("walkEnd"),branch("empty","nodes.isEmpty()","not nodes","nodes.empty()","!nodes.length"),ret("null","nil","None","nullptr"),close("emptyEnd"),
 stmt("root","Node root = nodes.get(nodes.size() - 1)","root = nodes[-1]","Node* root = nodes.back()","const root = nodes[nodes.length - 1]"),
 loop("more","!nodes.isEmpty()","nodes","!nodes.empty()","nodes.length > 0"),
 stmt("take","Node node = nodes.remove(nodes.size() - 1)","node = nodes.pop()","Node* node = nodes.back(); nodes.pop_back()","const node = nodes.pop()"),
 stmt("wire","node.next = nodes.isEmpty() ? null : nodes.get(nodes.size() - 1)","node.next = nodes[-1] if nodes else None","node->next = nodes.empty() ? nullptr : nodes.back()","node.next = nodes.length ? nodes[nodes.length - 1] : null"),
 close("moreEnd"),ret("root"),close()],
 (a,_,step,done)=>{
  const links=a.map((v,i)=>i===a.length-1?-1:i+1);
  const view=()=>({kind:"list" as const,label:"Node links",items:a.map((value,i)=>({value,label:"node "+i,next:links[i]<0?"null":"node "+links[i]}))});
  step("init","Start with an empty stack","Each stored reference keeps a node accessible while its link changes.",{stored:0},{structure:view()});
  for(let i=0;i<a.length;i++){
   step("save","Push node "+i,"The last node pushed will become the new head.",{head:i,stored:i+1},{at:{head:i},structure:view(),question:["What will the stack size become?",i+1]});
   step("advance","Save the remaining list","Move head forward before changing the stored node’s next link.",{head:i+1<a.length?i+1:"null",stored:i+1},{at:i+1<a.length?{head:i+1}:{},structure:view()});
   links[i]=-1;
   step("detach","Detach node "+i,"Clearing this link prevents a cycle when we connect the nodes in reverse order.",{head:i+1<a.length?i+1:"null",stored:i+1},{at:{top:i},structure:view()});
  }
  if(!a.length)return done([],"There is no node to reverse.",{stored:0},{structure:view()},"nil");
  const root=a.length-1;
  step("root","Choose the last node as head","Keep this reference for the final return.",{root,stored:a.length},{at:{root},structure:view()});
  for(let i=root;i>=0;i--){
   step("take","Pop node "+i,"The next reference on the stack belongs to its former predecessor.",{root,node:i,stored:i},{at:{node:i},structure:view()});
   links[i]=i-1;
   step("wire","Set node "+i+"’s next link",i?"Link back to the new stack top. The stack keeps the remaining nodes available.":"Finish with null so the new tail has no successor.",{root,node:i,stored:i},{at:{node:i},structure:view()});
  }
  const out:number[]=[];for(let i=root;i>=0;i=links[i])out.push(a[i]);
  done(out,"Starting at the saved root now visits the original nodes in reverse order.",{root,stored:0},{at:{root},structure:view()});
 });
