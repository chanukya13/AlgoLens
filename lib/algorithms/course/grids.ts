import type {TraceStep} from "../types.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,buffer,either,fixed,swap,row,type Frame} from "./kit.ts";

function outputGrid(out:readonly (string|number)[],cols:number,active?:number):Frame{
 const structure:TraceStep["structure"]={...sequence("Output · "+out.length/cols+" × "+cols,out)!,columns:cols,active};
 return {structure};
}
const size=stmt("size","int rows = n / cols","rows = n // cols","int rows = n / cols","const rows = Math.floor(n / cols)");
const cell=(i:string,expr:string)=>assign(i,i,expr);
function matrix(rotate:boolean){
 const target=rotate?"c * rows + (rows - 1 - r)":"c * rows + r";
 const detail=rotate?"The original column becomes the output row. Count the old rows from the right to turn clockwise.":"The old column becomes the output row. Each new row contains as many entries as the old grid had rows.";
 const meta={
  id:rotate?"rotate-image" as const:"transpose" as const,name:rotate?"Rotate a Square Matrix":"Transpose a Matrix",concept:"matrix-indexing" as const,
  description:rotate?"Rotate a square grid 90 degrees clockwise. The top row becomes the rightmost column, in order from top to bottom.":"Exchange rows with columns. Start with a rectangular grid stored row by row and work out where each cell goes.",
  constraints:["1 to 24 integer values entered row by row.",rotate?"The column count squared must equal the number of values.":"Column count must divide the number of entries evenly."],
  returns:rotate?"The rotated square grid in row order.":"The transposed grid in row order. A grid with r rows and c columns becomes c rows by r columns.",
  parameterLabel:"Columns",presets:[sample("Square",[1,2,3,4,5,6,7,8,9],3),sample(rotate?"Two rows":"Rectangle",rotate?[1,2,3,4]:[1,2,3,4,5,6],2),sample("Single",[1],1)],
  alternatives:["Keep every element at the original index.","Reverse the entire row-major array."] as [string,string],
  bug:fault(rotate?"Forget to reverse the row index":"Reverse the old row index","dest",target,rotate?"c * rows + r":"c * rows + (rows - 1 - r)",rotate?"Swapping coordinates alone transposes the grid. A clockwise rotation must also reverse the old row position.":"A transpose swaps coordinates without reversing either axis.")
 };
 return lesson(meta,solution("Map each input cell",detail,"O(r × c)","Each of r rows supplies c cells. Every cell is copied once.","O(1)","Only indices are needed beyond the returned grid, which stores r × c entries.",
 [fn("transform","int[]","int[] a, int cols"),length,size,buffer("init","out","n"),times("outer","r","0","rows"),times("inner","c","0","cols"),cell("dest",target),stmt("write","out[dest] = a[r * cols + c]"),close("endInner"),close("endOuter"),ret("out"),close()],
 (a,cols,bug,step,done)=>{
  const rows=a.length/cols,out=Array<number>(a.length).fill(0),written=new Set<number>();
  const view=(dest?:number)=>outputGrid(out.map((x,i)=>written.has(i)?x:"·"),rows,dest);
  step("init","Prepare a "+cols+" × "+rows+" grid",detail,{rows,cols},view());
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const i=r*cols+c,dest=c*rows+(rotate!==bug?rows-1-r:r);
   step("dest","Map cell ("+r+", "+c+")",detail,{r,c,rows,cols,dest},{...view(dest),at:{i},question:["What is the flat output index for cell ("+r+", "+c+") in a "+rows+" by "+cols+" grid?",dest]});
   out[dest]=a[i];written.add(dest);step("write","Copy "+a[i]+" to slot "+dest,"This cell now occupies its final position.",{r,c,dest},{...view(dest),at:{i}});
  }
  done(out,"Read the new "+cols+" × "+rows+" grid row by row.",{rows:cols,cols:rows},view());
 },"Optimal time"),rotate?method("Optimal space","Transpose and reverse","Swap across the main diagonal, then reverse each row in place.","O(n²)","For side length n there are n(n − 1)/2 swaps across the diagonal and n × floor(n/2) swaps across rows.","O(1)","The original square grid holds the result. Each swap needs only a temporary value.",
 [row("signature","static int[] turn(int[] a, int cols) {","def turn(a, cols):","vector<int>& turn(vector<int>& a, int cols) {","function turn(a, cols) {"),
 times("rows","r","0","cols"),times("upper","c","r + 1","cols"),swap("a[r * cols + c]","a[c * cols + r]"),close("endUpper"),close("endRows"),
 times("all","r","0","cols"),assign("left","l","r * cols"),assign("right","h","l + cols - 1"),loop("loop","l < h"),{...swap("a[l]","a[h]"),id:"mirror"},stmt("inc","l += 1"),stmt("dec","h -= 1"),close("endLoop"),close("endAll"),ret("a"),close()],
 (a,cols,step,done)=>{
  step("rows","Start above the diagonal","Visit only one side so no pair is swapped twice.",{cols});
  for(let r=0;r<cols;r++)for(let c=r+1;c<cols;c++){const i=r*cols+c,j=c*cols+r;[a[i],a[j]]=[a[j],a[i]];step("swap","Exchange mirrored cells","Interchange the row and column.",{r,c,i,j},{mark:[i,j],kind:"swap"});}
  for(let r=0;r<cols;r++)for(let l=r*cols,h=l+cols-1;l<h;l++,h--){[a[l],a[h]]=[a[h],a[l]];step("mirror","Reverse row "+r,"The mirror after transposition completes a clockwise turn.",{r,l,h},{mark:[l,h],kind:"swap"});}
  done(a,"The square now holds the rotated image.",{cols});
 }):method("Alternative","Read column by column","Fill the output in order by scanning each input column from top to bottom.","O(r × c)","Visit all r rows for each of c columns.","O(1)","Only three counters are needed in addition to the returned grid.",
 [fn("columns","int[]","int[] a, int cols"),length,size,buffer("init","out","n"),assign("start","p","0"),times("outer","c","0","cols"),times("inner","r","0","rows"),stmt("write","out[p] = a[r * cols + c]"),stmt("move","p += 1"),close("endInner"),close("endOuter"),ret("out"),close()],
 (a,cols,step,done)=>{const rows=a.length/cols,out:number[]=[];const view=()=>outputGrid(a.map((_,i)=>out[i]??"·"),rows,out.length-1);
  step("init","Allocate the output grid","Reserve one slot for every input cell.",{cols,rows},view());
  step("start","Read down the first column","A column becomes one complete output row.",{cols,rows,p:0},view());
  for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){const i=r*cols+c;out.push(a[i]);step("write","Append "+a[i],"The original column stays fixed while the row increases.",{r,c,p:out.length-1},{...view(),at:{i}});}
  done(out,"All columns have become rows.",{cols:rows,rows:cols},view());
 }),true);
}

function tree(depth:boolean){
 const result=depth?"int":"long";
 const value=depth?"1 + Math.max(left, right)":"left + right";
 const child=(name:string,offset:number)=>assign(name,name,"visit(a, 2 * i + "+offset+")",result);
 const action=depth?"A node adds one level above its deeper subtree.":"Only a left child without children contributes its own value.";
 const recursive=solution("Recursive traversal",depth?"The depth of an empty subtree is zero. Add one to the larger child depth.":"A leaf has no left child in a complete tree. Add its value only if its index marks a left child.",
 "O(n)","Each node is entered once and does constant work outside its two child calls.","O(h)","A stack of h calls holds the current root-to-node path. For a complete tree, h is logarithmic in n.",
 [row("helper","static "+result+" visit(int[] a, int i) {","def visit(a, i):",(depth?"int":"long long")+" visit(const vector<int>& a, int i) {","function visit(a, i) {"),length,branch("empty","i >= n"),ret("0","zero"),close("endEmpty"),
 ...(!depth?[branch("leaf","2 * i + 1 >= n && i % 2 == 1","2 * i + 1 >= n and i % 2 == 1"),ret("a[i]","take"),close("endLeaf")]:[]),
 child("left",1),child("right",2),ret(value,"combine",depth?"1 + max(left, right)":value,depth?"1 + max(left, right)":value,value),close("endHelper"),
 fn(depth?"depth":"leftSum",result),ret("visit(a, 0)"),close()],
 (a,_,bug,step,done)=>{
  const visited:number[]=[];
  const view=(i:number):Frame=>({tree:visited,at:{i}});
  step("signature","Start at the root","The level-order representation puts the root at index 0.",{n:a.length},{tree:[]});
  function visit(i:number):number{
   if(i>=a.length)return 0;
   visited.push(i);step("empty","Visit node "+i,"Its possible children are at "+(2*i+1)+" and "+(2*i+2)+".",{i,value:a[i],n:a.length},view(i));
   if(!depth&&2*i+1>=a.length&&i%2===(bug?0:1)){
    step("take","Include leaf "+a[i],action,{i,value:a[i]},{...view(i),question:["What does this leaf contribute?",a[i]]});return a[i];
   }
   const left=visit(2*i+1);step("left","Left subtree returns "+left,"Retain this result while visiting the right child.",{i,left},view(i));
   const right=visit(2*i+2),answer=depth?(bug?0:1)+Math.max(left,right):left+right;
   step("right","Right subtree returns "+right,"Both child results are available now.",{i,left,right},view(i));
   step("combine","Return "+answer+" from node "+i,action,{i,left,right,answer},{...view(i),question:["What does this subtree return?",answer]});return answer;
  }
  const answer=visit(0);done(answer,a.length?"The root combines the entire tree.":"An empty tree contributes zero.",{answer},{tree:visited});
 },depth?"Baseline":"Optimal time");
 return lesson({
  id:depth?"tree-depth":"tree-left-leaves",name:depth?"Maximum Tree Depth":"Sum of Left Leaves",concept:"tree-traversal",
  description:depth?"Count the nodes along the longest path from the root to a leaf. A leaf is a node without children.":"Sum the values of leaves that are left children of their parents. A root with no children is not a left child.",
  constraints:["0 to 24 nodes, entered level by level.","Complete binary tree, filled from left to right without gaps."],
  returns:depth?"The number of levels, or 0 for an empty tree.":"The sum of qualifying leaves, or 0 when there are none.",
  presets:[sample("Partial level",[8,4,10,2,6,9]),sample("Only left",[1,2]),sample("Root alone",[5]),sample("Empty",[])],
  alternatives:depth?["Count all nodes instead of levels.","Add both subtree depths."]:["Include every left child even if it has children.","Add the right leaves instead."],
  bug:depth?fault("Omit the current level","combine","1 + ","0 + ","The child result excludes the current node. Add one to count this level."):fault("Count right-side indices","leaf","== 1","== 0","Left children are at odd indices with a zero-based level-order layout.")
 },recursive,depth?method("Optimal","Jump between levels","In a complete tree, a level exists exactly when its leftmost index is present.","O(log n)","The first index advances from 0 to 1, 3, 7 and so on. This doubles the covered capacity each time.","O(1)",fixed,
 [fn("levels","int"),length,assign("init","levels","0"),assign("first","i","0"),loop("loop","i < n"),stmt("add","levels += 1"),stmt("next","i = 2 * i + 1"),close("endLoop"),ret("levels"),close()],
 (a,_,step,done)=>{let levels=0;const tree:number[]=[];step("init","Count existing levels","A complete tree cannot skip a level.",{levels},{tree});
  for(let i=0;i<a.length;i=2*i+1){tree.push(i);levels++;step("add","Count level "+levels,"Index "+i+" is the first node of this level.",{i,levels},{at:{i},tree});}
  done(levels,"There is no deeper populated level.",{levels},{tree});
 }):method("Optimal space","Scan left positions","Only odd positions can be left children. Check each for a missing child.","O(n)","Half of the positions are inspected once.","O(1)",fixed,
 [fn("sumLeft","long"),length,assign("sum","total","0","long"),assign("start","i","1"),loop("loop","i < n"),branch("leaf","2 * i + 1 >= n"),stmt("add","total += a[i]"),close("endLeaf"),stmt("jump","i += 2"),close("endLoop"),ret("total"),close()],
 (a,_,step,done)=>{const tree:number[]=[];let total=0;step("start","Skip the root","The first left child has index 1.",{total},{tree});
  for(let i=1;i<a.length;i+=2){tree.push(i);const leaf=2*i+1>=a.length;if(leaf)total+=a[i];step(leaf?"add":"leaf","Inspect left child "+i,leaf?"No children exist, so include this value.":"This node has children and cannot be a leaf.",{i,total},{tree,at:{i},question:either("Is this a leaf?",leaf)});}
  done(total,"All left-child positions have been checked.",{total},{tree});
 }),true);
}
export const grids=[matrix(false),matrix(true),tree(true),tree(false)];
