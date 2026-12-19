import {method,fn,stmt,branch,assign,times,ret,close,buffer,length,loop,totals,row,sequence} from "./kit.ts";

export function gridScan(byRow:boolean){
 const axis=byRow?"row":"column";
 return method("Brute force","Filter by "+axis,"Scan the entire grid for each "+axis+". Only add cells that belong to the current group.",
 byRow?"O(r² × c)":"O(r × c²)","Each of the "+(byRow?"r rows":"c columns")+" triggers a scan of r × c cells.",
 byRow?"O(r)":"O(c)","The output has one total per "+axis+". A few indices use constant extra space.",
 [fn("sumGroups","long[]","int[] a, int cols"),length,stmt("size","int size = "+(byRow?"n / cols":"cols"),"size = "+(byRow?"n // cols":"cols"),"int size = "+(byRow?"n / cols":"cols"),"const size = "+(byRow?"n / cols":"cols")),
 buffer("init","out","size",true),times("outer","g","0","size"),times("inner","i","0","n"),
 byRow?branch("test","i / cols == g","i // cols == g","i / cols == g","Math.floor(i / cols) === g"):branch("test","i % cols == g"),
 stmt("add","out[g] += a[i]"),close("ifEnd"),close("innerEnd"),close("outerEnd"),ret("out"),close()],
 (a,cols,step,done)=>{
  const size=byRow?a.length/cols:cols,out=Array<number>(size).fill(0);
  const view=()=>totals(byRow?"Row totals":"Column totals",out);
  step("init","Start with "+size+" totals","Every "+axis+" gets its own slot.",{size,cols},view());
  out.forEach((_,g)=>a.forEach((x,i)=>{
   const group=byRow?Math.floor(i/cols):i%cols;
   step("test","Test "+axis+" "+g,"This cell belongs to "+axis+" "+group+".",{i,g,group},{...view(),mark:[i],question:["Does this cell belong to group "+g+"? Enter 1 or 0.",Number(group===g)]});
   if(group===g){out[g]+=x;step("add","Add "+x,"Only the selected group changes.",{i,g,total:out[g]},{...view(),mark:[i]});}
  }));
  done(out,"Every cell contributed to exactly one total.",{size},view());
 });
}
export const diagonalScan=method("Brute force","Check all coordinates","Visit every matrix cell and add only those whose row and column numbers match.",
 "O(n²)","For an n × n square, n rows each require n column checks.","O(1)","Two loop indices and a running total use constant memory.",
 [fn("diagonal","long","int[] a, int n"),assign("init","sum","0","long"),times("row","r","0","n"),times("col","c","0","n"),branch("test","r == c"),stmt("add","sum += a[r * n + c]"),close("ifEnd"),close("colEnd"),close("rowEnd"),ret("sum"),close()],
 (a,n,step,done)=>{
  let sum=0;step("init","Start with zero","Only positions on the main diagonal count.",{n,sum});
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
   const i=r*n+c;
   step("test","Test cell ["+r+", "+c+"]","A diagonal cell has matching coordinates.",{r,c,sum},{mark:[i],question:["Does this cell contribute? Enter 1 or 0.",Number(r===c)]});
   if(r===c){sum+=a[i];step("add","Include "+a[i],"The coordinates match.",{r,c,sum},{mark:[i]});}
  }
  done(sum,"Every coordinate has been checked.",{n,sum});
 });

export function treeStack(order:"preorder"|"inorder"|"postorder"){
 const orderText={preorder:"root, left, right",inorder:"left, root, right",postorder:"left, right, root"}[order];
 const pushes=[
  ["left","2 * i + 1"],["right","2 * i + 2"],["root","-i - 1"]
 ];
 const schedule={preorder:[1,0,2],inorder:[1,2,0],postorder:[2,1,0]}[order].map(x=>pushes[x]);
 const push=(id:string,expr:string)=>stmt(id,"stack.push("+expr+")","stack.append("+expr+")","stack.push_back("+expr+")","stack.push("+expr+")");
 return method("Alternative","Explicit stack","Simulate recursive calls using a stack of indices. Negative entries mean “record this node”. Push actions in reverse order to visit "+orderText+".",
 "O(n)","Each real node is expanded once and recorded once. The two child checks per node add only linear work.",
 "O(h)","At most a constant number of pending actions per tree level are kept for height h. The returned sequence takes a separate O(n).",
 [row("signature","static List<Integer> traverse(int[] a) {","def traverse(a):","vector<int> traverse(const vector<int>& a) {","function traverse(a) {"),length,
 stmt("out","List<Integer> out = new ArrayList<>()","out = []","vector<int> out","const out = []"),
 stmt("init","Deque<Integer> stack = new ArrayDeque<>()","stack = []","vector<int> stack","const stack = []"),
 push("start","0"),loop("loop","!stack.isEmpty()","stack","!stack.empty()","stack.length > 0"),
 stmt("pop","int i = stack.pop()","i = stack.pop()","int i = stack.back(); stack.pop_back()","const i = stack.pop()"),
 branch("missing","i >= n"),stmt("skip","continue"),close("skipEnd"),branch("marker","i < 0"),
 stmt("visit","out.add(a[-i - 1])","out.append(a[-i - 1])","out.push_back(a[-i - 1])","out.push(a[-i - 1])"),stmt("next","continue"),close("markerEnd"),
 ...schedule.map(([id,expr])=>push(id,expr)),close("loopEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const stack:number[]=[],visited:number[]=[],out:number[]=[];
  const view=()=>({tree:visited,structure:{...sequence("Pending actions",stack,"stack")!,output:[...out]}});
  step("out","Create the visit order","Append a value only when visiting the node.",{visited:0},{tree:[],...totals("Visit order",out)});
  step("init","Create the stack","The next action will come from the top.",{pending:0},view());
  stack.push(0);
  const state=(i:number)=>({i,pending:stack.length,top:stack.at(-1)??null});
  step("start","Schedule the root","Index 0 is the root if the tree is nonempty.",{top:0},view());
  while(stack.length){
   const i=stack.pop()!;
   if(i>=a.length){step("skip","Skip absent child "+i,"This index lies beyond the last node.",state(i),view());continue;}
   const index=i<0?-i-1:i;
   step("pop","Pop "+i,i<0?"A negative marker means record node "+index+".":"Plan the actions for node "+i+".",state(i),{...view(),mark:[index]});
   if(i<0){
    visited.push(index);out.push(a[index]);
    step("visit","Record "+a[index],"Decoding the marker gives index "+index+".",state(i),{...view(),mark:[index],kind:"found",question:["Which value will be recorded?",a[index]]});
   }else for(const [id] of schedule){
    const code=id==="root"?-i-1:2*i+(id==="left"?1:2);stack.push(code);
    step(id,"Push "+id+" action "+code,"The last action pushed is the first performed. We want "+orderText+".",state(i),{...view(),mark:[i]});
   }
  }
  done(out,"The stack is empty. All nodes were recorded once.",{visited:visited.length},view());
 });
}
