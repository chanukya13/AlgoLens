// The order here is the suggested sequence. Existing URLs still identify the same exercises.
export const topics = [
  {name:"Number Theory",group:"Foundations",requires:[],intro:"Start with one number. Use division and remainders to find digits and factors.",
   primer:"A variable stores a value. A loop repeats a step. For 37, integer division by 10 gives 3 and 37 % 10 gives the remainder, 7. These two operations let us visit one digit at a time.",
   models:["digit-sum","number-palindrome","is-prime","gcd","lcm"]},
  {name:"Sorting",group:"Foundations",requires:["Number Theory"],intro:"Use comparisons, swaps and groups to put values in order.",
   primer:"An array is a row of numbered boxes. The first position is 0. In [7, 2, 5], a[0] is 7 and a[1] is 2. Swapping them changes the row to [2, 7, 5]. An inner loop compares neighbors. An outer loop repeats that pass.",
   models:["bubble-sort","selection-sort","insertion-sort","sort-colors","merge-sort"]},
  {name:"Searching",group:"Foundations",requires:["Sorting"],intro:"Compare a full scan with searches that use sorted order.",
   primer:"The index tells you where a value lives. In [3, 5, 8], the value 5 is at index 1. Only a sorted row lets a comparison rule out a whole side.",
   models:["linear-search","binary-search","search-insert","first-occurrence","upper-bound"]},
  {name:"Arrays",group:"Foundations",requires:["Searching"],intro:"Learn what to remember as you visit each element once.",
   primer:"For n elements the last index is n − 1. After each visit, ask what one number could summarize the part you have already seen.",
   models:["array","array-maximum","consecutive-ones","stock-profit","max-subarray"]},
  {name:"Two Pointers",group:"Array patterns",requires:["Arrays","Sorting"],intro:"Coordinate two positions to scan, compact or compare values.",
   primer:"Two indices can start at opposite ends or travel in the same direction. Decide what a pointer can safely skip before moving it.",
   models:["reverse-array","remove-element","move-zeroes","two-pointers","water-container"]},
  {name:"Prefix Sum",group:"Array patterns",requires:["Arrays"],intro:"Save running totals to answer questions about ranges and splits.",
   primer:"Let prefix[i] be the total before position i. Subtracting prefix[left] from prefix[right] leaves exactly the elements from left through right − 1.",
   models:["prefix-sum","highest-altitude","range-sums","pivot-index","valid-splits"]},
  {name:"Sliding Window",group:"Array patterns",requires:["Two Pointers","Prefix Sum"],intro:"Reuse work as a fixed or variable range moves along an array.",
   primer:"A subarray is a continuous block. Moving a window changes only its edges. Track which value leaves and which one enters before updating the answer.",
   models:["sliding-window","minimum-window","window-evens","shortest-window","flip-ones"]},
  {name:"Strings",group:"Structures",requires:["Arrays","Two Pointers"],intro:"Walk through characters and compare positions, words and vowels.",
   primer:"A string stores characters in order. Index 0 reads the first character. In these exercises spaces count, and uppercase letters differ from lowercase ones.",
   models:["count-vowels","last-word","reverse-string","string","reverse-vowels"]},
  {name:"Hash Table",group:"Structures",requires:["Arrays","Prefix Sum"],intro:"Use keys to remember values, frequencies and past totals.",
   primer:"A set tells you whether a key exists. A map also remembers a value for that key, such as a count or the first index where you saw it.",
   models:["distinct-count","hash-table","first-duplicate","two-sum","subarray-count"]},
  {name:"Linked List",group:"Structures",requires:["Two Pointers"],intro:"Follow links and rewire nodes without losing the rest of the list.",
   primer:"The head is the first node. Each node stores a value and the next link. A null link marks the end. Equal values can belong to different nodes.",
   models:["list-length","list-middle","remove-list-value","linked-list","list-palindrome"]},
  {name:"Stack",group:"Structures",requires:["Arrays","Strings"],intro:"Work backward from the latest unfinished task.",
   primer:"Think of a stack of plates. Push puts one plate on top. Pop takes the top plate off. The last item added is the first one removed.",
   models:["stack","balanced-parentheses","minimum-add","adjacent-pairs","next-greater"]},
  {name:"Queue",group:"Structures",requires:["Arrays","Stack"],intro:"Simulate a waiting line, rotate requests and expire old entries.",
   primer:"Join the back and leave from the front. In [4, 7, 9], the next item out is 4. The other two keep their order.",
   models:["queue","rotate-queue","recent-calls","ticket-time","last-remaining"]},
  {name:"Recursion",group:"Beyond basics",requires:["Stack","Number Theory"],intro:"Identify a stopping case and follow the return of smaller calls.",
   primer:"A function can call itself on a smaller input. Each call waits on the call stack. A base case returns an answer without making another call.",
   models:["factorial","recursion","recursive-count","fibonacci","power-two-n"]},
  {name:"Matrix",group:"Beyond basics",requires:["Arrays","Two Pointers"],intro:"Navigate a grid by row and column, then transform its shape.",
   primer:"Enter rows from top to bottom. For c columns, cell (r, j) is at index r × c + j. Row and column numbers both start at zero.",
   models:["row-sums","column-sums","diagonal-sum","transpose","rotate-image"]},
  {name:"Binary Tree",group:"Beyond basics",requires:["Recursion","Queue"],intro:"Explore parent and child links, traversal order and depth.",
   primer:"Each node has at most two children. We use complete trees stored level by level. Position i has children at 2i + 1 and 2i + 2 when those positions exist.",
   models:["tree-preorder","tree-inorder","tree-postorder","tree-depth","tree-left-leaves"]},
  {name:"Bit Manipulation",group:"Beyond basics",requires:["Number Theory"],intro:"Read binary digits, build masks and recognize powers of two.",
   primer:"A bit is 0 or 1. From right to left its value doubles each time. Binary 101 is 4 + 0 + 1 = 5. A mask selects positions for an operation.",
   models:["test-bit","toggle-bit","count-bits","bit-complement","power-of-two"]}
] as const;
export const orderedModels=topics.flatMap(t=>[...t.models]);
export type Topic = typeof topics[number];
export type ModelId = Topic["models"][number];
export function topicFor(id:string):Topic {
  const found=topics.find(t=>t.models.some(x=>x===id));
  if(!found)throw new Error("Unknown problem");
  return found;
}
export function learningStep(id:ModelId){
  const topic=topicFor(id);
  const index=orderedModels.indexOf(id);
  const next:ModelId|undefined=orderedModels[index+1];
  return {topic,order:topics.indexOf(topic)+1,next,nextTopic:next?topicFor(next):undefined};
}
export const groups=[...new Set(topics.map(t=>t.group))];
export const textProblems = new Set<string>(["string","count-vowels","reverse-string","balanced-parentheses","last-word","reverse-vowels","minimum-add","adjacent-pairs"]);
export const scalarProblems = new Set<string>(["factorial","count-bits","test-bit","toggle-bit","is-prime","digit-sum","number-palindrome","power-of-two","bit-complement","fibonacci","power-two-n"]);
export const matrixProblems = new Set<string>(["row-sums","column-sums","diagonal-sum","transpose","rotate-image"]);
export const sortedProblems = new Set<string>(["binary-search","first-occurrence","upper-bound","two-pointers","search-insert"]);
export const windowProblems = new Set<string>(["sliding-window","minimum-window","window-evens","range-sums"]);
export const listProblems = new Set<string>(["list-length","list-middle","linked-list","remove-list-value","list-palindrome"]);
export function inputLabel(id:string){
  if(id==="balanced-parentheses"||id==="minimum-add")return "Parentheses";
  if(textProblems.has(id))return "String (case-sensitive)";
  if(scalarProblems.has(id))return "Integer (n)";
  if(id==="gcd"||id==="lcm")return "Two integers (a, b)";
  if(matrixProblems.has(id))return "Grid values in row order";
  if(id.startsWith("tree-"))return "Node values in level order";
  if(listProblems.has(id))return "Node values (head first)";
  if(id==="recent-calls")return "Request times (milliseconds)";
  if(id==="ticket-time")return "Tickets needed (front first)";
  if(id==="queue"||id==="rotate-queue"||id==="last-remaining")return "Queue values (front first)";
  return "Array (comma-separated)";
}
export function displayInput(id:string,a:readonly number[]){
  if(textProblems.has(id))return JSON.stringify(String.fromCharCode(...a));
  if(scalarProblems.has(id))return String(a[0]);
  return "["+a.join(", ")+"]";
}
export function displayResult(id:string,result:number|string|readonly number[]){
  if(["reverse-string","reverse-vowels","adjacent-pairs"].includes(id))return JSON.stringify(result);
  return Array.isArray(result)?"["+result.join(", ")+"]":String(result);
}
