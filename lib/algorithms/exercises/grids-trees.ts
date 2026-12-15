import {exercise,fn,row,stmt,assign,ret,branch,times,close,length,sample,sequence,fault} from "./kit.ts";
import type {ExerciseId} from "../types.ts";

function matrix(byRow:boolean){
 const axis=byRow?"row":"column",key=byRow?"i / cols":"i % cols",py=byRow?"i // cols":key,js=byRow?"Math.floor(i / cols)":key;
 return exercise({
 id:byRow?"row-sums":"column-sums",name:byRow?"Sum Each Row":"Sum Each Column",
 description:"Given the rows of a rectangular grid in order, compute a separate sum for every "+axis+". Supply the number of columns so each value can be placed at its coordinates.",
 constraints:["1 to 24 integers, read left to right across each row","The column count must be positive and divide the number of values evenly."],
 returns:"One total for each "+axis+", ordered from "+(byRow?"top to bottom.":"left to right."),
 parameterLabel:"Columns",presets:[sample("Two rows",[2,5,1,4,3,8],3),sample("Single cell",[-4],1),sample("Three rows",[1,-2,3,5,9,-6],2)],
 intuition:"Each total includes only the visited cells belonging to its "+axis+".",concept:"matrix-indexing",
 time:"O(r × c)",space:byRow?"O(r)":"O(c)",complexityNote:"Visit every cell once. The output stores one number for each "+axis+". Here r is the row count and c is the column count.",
 technique:byRow?"Divide the flat index by the width and round down.":"Take the flat index modulo the width.",
 alternatives:["Assign every value to the first total.","Add only the diagonal entries."],
 rows:[fn(byRow?"rowSums":"columnSums","long[]","int[] a, int cols"),length,
 stmt("size","int size = "+(byRow?"n / cols":"cols"),"size = "+(byRow?"n // cols":"cols"),"int size = "+(byRow?"n / cols":"cols"),"const size = "+(byRow?"n / cols":"cols")),
 stmt("init","long[] totals = new long[size]","totals = [0] * size","vector<long long> totals(size, 0)","const totals = Array(size).fill(0)"),
 times("loop","i","0","n"),stmt("key","int group = "+key,"group = "+py,"int group = "+key,"const group = "+js),
 stmt("add","totals[group] += a[i]"),close("loopEnd"),ret("totals"),close()],
 bug:fault("Subtract every cell","add","+=","-=","Each cell contributes its signed value. Subtracting it reverses its contribution.")
 },(a,cols,bug,emit,done)=>{
  const totals:number[]=Array(byRow?a.length/cols:cols).fill(0);
  const frame=()=>sequence(byRow?"Row totals":"Column totals",totals);
  emit("init","Allocate "+totals.length+" totals","Every "+axis+" begins with sum zero.",{rows:a.length/cols,cols},{structure:frame()});
  a.forEach((x,i)=>{
   const row=Math.floor(i/cols),column=i%cols,group=byRow?row:column;
   emit("key","Locate cell ["+row+", "+column+"]",byRow?"Integer division by the width gives the row index.":"The remainder after division by the width gives the column index.",{i,row,column,group},{mark:[i],structure:frame(),question:["Which "+axis+" index receives the next value?",group]});
   totals[group]+=bug?-x:x;
   emit("add","Update "+axis+" "+group,(bug?"Subtract ":"Add ")+x+" for a new total of "+totals[group]+".",{i,row,column,total:totals[group]},{mark:[i],structure:frame(),question:["What will this "+axis+" total become?",totals[group]]});
  });
  done(totals,"Every cell contributed once.",{rows:a.length/cols,cols},{structure:frame()});
 });
}

const diagonal=exercise({
 id:"diagonal-sum",name:"Main Diagonal Sum",description:"Find the sum of the cells from the top-left to the bottom-right of a square matrix. Enter the grid one row at a time and specify its width.",
 constraints:["Use a 1 × 1, 2 × 2, 3 × 3 or 4 × 4 square grid.","Number of input values = columns × columns."],
 returns:"The sum of entries whose row and column indices match.",
 parameterLabel:"Columns",presets:[sample("Three by three",[1,2,3,4,5,6,7,8,9],3),sample("Two by two",[3,0,2,-4],2),sample("Single cell",[7],1)],
 intuition:"The main diagonal contains precisely the coordinates [i, i].",concept:"matrix-indexing",
 time:"O(n)",space:"O(1)",complexityNote:"For an n × n matrix, only n cells are visited. A single accumulator holds their sum.",
 technique:"Read positions i × n + i in the row-major input.",alternatives:["Add every value in the grid.","Read only the first row."],
 rows:[fn("mainDiagonal","long","int[] a, int n"),assign("init","sum","0","long"),times("loop","i","0","n"),assign("cell","index","i * n + i"),
 stmt("add","sum += a[index]"),close("loopEnd"),ret("sum"),close()],
 bug:fault("Always read column zero","cell","i * n + i","i * n","The main diagonal advances both the row and the column. Using just the row offset reads the first column.")
},(a,n,bug,emit,done)=>{
 let sum=0;emit("init","Start with an empty diagonal","Visit just one cell per row.",{n,sum});
 for(let i=0;i<n;i++){
  const index=i*n+(bug?0:i);emit("cell","Select cell ["+i+", "+index%n+"]","The row starts at offset "+i*n+". Add the column index.",{i,index,sum},{mark:[index]});
  sum+=a[index];emit("add","Add "+a[index],"The running total now covers "+(i+1)+" rows.",{i,index,sum},{mark:[index],question:["What will the diagonal total become?",sum]});
 }
 done(sum,"Each row has supplied one diagonal entry.",{n,sum});
});

function traversal(order:"preorder"|"inorder"|"postorder"){
 const id:ExerciseId=order==="preorder"?"tree-preorder":order==="inorder"?"tree-inorder":"tree-postorder";
 const title=order[0].toUpperCase()+order.slice(1);
 const orders={preorder:"root, left subtree, right subtree",inorder:"left subtree, root, right subtree",postorder:"left subtree, right subtree, root"};
 const visit=stmt("visit","out.add(a[i])","out.append(a[i])","out.push_back(a[i])","out.push(a[i])");
 const left=stmt("left","visit(a, 2 * i + 1, out)"),right=stmt("right","visit(a, 2 * i + 2, out)");
 const body=order==="preorder"?[visit,left,right]:order==="inorder"?[left,visit,right]:[left,right,visit];
 return exercise({
 id,name:title+" Traversal",
 description:"Walk a complete binary tree in "+order+". For every subtree, visit the "+orders[order]+". Enter nodes level by level, from left to right. The first value is the root.",
 constraints:["0 to 24 integer nodes, with no gaps in level order","For node i, children are at 2i + 1 and 2i + 2 when those indices exist."],
 returns:"The node values in "+order+", with each node visited once.",
 presets:[sample("Balanced tree",[8,4,12,2,6,10,14]),sample("Partial last level",[1,2,3,4]),sample("Single root",[9]),sample("Empty tree",[])],
 intuition:"Apply the same order inside every subtree. Here the order is "+orders[order]+".",concept:"tree-traversal",
 time:"O(n)",space:"O(h)",complexityNote:"Each of n nodes is visited once. Recursive calls occupy at most the height h plus one base case. The returned list separately uses O(n) space.",
 technique:"Visit "+orders[order]+".",alternatives:order==="preorder"?["Visit the root after both children.","Visit nodes only by level."]:order==="inorder"?["Visit the root before both children.","Visit the root after both children."]:["Visit the root before both children.","Visit nodes only by level."],
 prerequisites:["Recursion","Array indexing"],
 rows:[row("helper","static void visit(int[] a, int i, List<Integer> out) {","def visit(a, i, out):","void visit(const vector<int>& a, int i, vector<int>& out) {","function visit(a, i, out) {"),
 branch("guard","i >= a.length","i >= len(a)","i >= (int)a.size()"),stmt("base","return"),close("ifEnd"),...body,close("helperEnd"),
 row("signature","static List<Integer> "+order+"(int[] a) {","def "+order+"(a):","vector<int> "+order+"(const vector<int>& a) {","function "+order+"(a) {"),
 stmt("init","List<Integer> out = new ArrayList<>()","out = []","vector<int> out","const out = []"),stmt("start","visit(a, 0, out)"),ret("out"),close()],
 bug:fault("Skip the left child","left","2 * i + 1","2 * i + 2","The left child is at 2i + 1. Using 2i + 2 twice skips the left subtree and revisits the right one.")
 },(a,_,bug,emit,done)=>{
  const visited:number[]=[],out:number[]=[];
  const view=()=>({tree:visited,structure:sequence("Visit order",out)});
  emit("init","Start an empty traversal","Begin at the root, stored at index 0.",{visited:0},view());
  function walk(i:number,depth:number){
   if(i>=a.length){emit("base","Return from an empty branch","There is no node at index "+i+". Resume the parent call.",{i,depth},view());return;}
   emit("guard","Enter node "+a[i],"This index is inside the tree. Use the same traversal order on this subtree.",{i,depth,value:a[i]},{...view(),mark:[i]});
   for(const step of body){
    if(step.id==="visit"){
     out.push(a[i]);visited.push(i);
     emit("visit","Visit "+a[i],"In "+order+", record the root "+(order==="preorder"?"before its children.":order==="inorder"?"between its two subtrees.":"after its children."),{i,depth,visited:out.length},{...view(),mark:[i],kind:"found",question:["Which value is appended to the traversal next?",a[i]]});
    }else{
     const child=2*i+(step.id==="left"&&!bug?1:2);
     emit(step.id,"Follow the "+step.id+" branch","Compute the child index and make a smaller recursive call.",{i,depth,child},{...view(),mark:[i]});
     walk(child,depth+1);
    }
   }
  }
  walk(0,1);done(out,"The traversal has returned from the root.",{visited:out.length},view());
 });
}
export const gridsTrees=[matrix(true),matrix(false),diagonal,traversal("preorder"),traversal("inorder"),traversal("postorder")];
