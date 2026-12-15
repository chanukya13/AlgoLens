import {course} from "../course/index.ts";
import {getAlgorithm} from "../index.ts";
import {sourceCode} from "../languages.ts";
import {foundationLesson} from "../foundations.ts";
import {getExercise} from "../exercises/index.ts";
import type {AlgorithmId} from "../types.ts";
import type {ConceptId} from "../../learning/models.ts";
import {type Approach,type Method,type Tier,traceRunner,source,reuse,seek} from "./kit.ts";
import {storeNodes,recursiveLength,twoPassMiddle,stackedReverse} from "./lists.ts";
import {maxAll,allMatches,filterVowels,buildReverse,duplicateScan,frequency,iterFactorial,itCount} from "./sequences.ts";
import {stackArray,balance,cancel,greaterScan,shiftQueue,rotation,josephus,bubbleZero,copyZero} from "./linear.ts";
import {pairs,complements,prefixes,pivot,subarrays,windowMethod} from "./ranges.ts";
import {simpleSort,merge} from "./sorting.ts";
import {gridScan,diagonalScan,treeStack} from "./grids.ts";
import {arithmeticBit,clearBits,testFactors,trialPrime} from "./numbers.ts";

type Entry={title:string;tier:Tier;timeWhy:string;spaceWhy:string;before:Method[];after:Method[]};
function main(title:string,timeWhy:string,spaceWhy:string,before:Method[]=[],tier:Tier="Optimal",after:Method[]=[]):Entry{
 return {title,tier,timeWhy,spaceWhy,before,after};
}
const calls="One call handles each element and one handles the empty suffix. Each return does constant work.";
const depth="At the deepest point, n + 1 stack frames are live. Each frame remembers where to resume.";
const add="One addition per element gives n additions.";
const fixed="The loop keeps only an index and a running total.";
const setTime="There are at most n lookups and n insertions, each constant time on average. Collisions can slow the worst case.";
const setSpace="Up to n distinct values can be held in the set.";
const halve="Each comparison cuts the candidate interval roughly in half. After log₂ n halvings at most one candidate remains.";
const indices="Only the two bounds and a midpoint are needed, regardless of n.";
const moveTime="Build the first window in k operations. The remaining n − k shifts each remove and add one contribution, so k + (n − k) is linear.";
const moveSpace="Only the window indices, running value and best value are kept. No history of windows is needed.";
const windowEntry=(kind:"max"|"min"|"even")=>main("Sliding window",moveTime,moveSpace,[windowMethod(kind,false),windowMethod(kind,true)]);
const treeEntry=(order:"preorder"|"inorder"|"postorder")=>main("Recursive traversal",
 "Each node is visited once and each child link is followed once. The total work grows with n.",
 "Only one root-to-leaf path of h calls is active at a time. A complete tree has logarithmic height. The output separately holds n values.",
 [],"Optimal time",[treeStack(order)]);
const maskTime="A fixed-width shift creates the mask, followed by a single bit operation. The instruction count is independent of k.";
const maskSpace="The mask and result each fit in one machine word.";
const euclid="Every two remainder steps at least halve the smaller positive operand. Only logarithmically many divisions are needed.";
const registers="The loop reuses the same two numbers and one remainder.";
const base:Partial<Record<AlgorithmId,Entry>>={
 ...Object.fromEntries(course.map(c=>[c.spec.id,c.entry])),
 array:main("Running total",add,fixed,[reuse("recursion","Alternative","Recursive sum","Start at index 0. Add the element to the sum returned by the remaining suffix.","O(n)",calls,"O(n)",depth)]),
 "array-maximum":main("Running maximum","The first element initializes the maximum. The remaining n − 1 values require one comparison each.","Only the best value so far and an index are kept.",[maxAll]),
 "linear-search":main("Stop at the first match","A first-position match takes one check. In the worst case a missing target requires all n checks.","The index and target require constant storage.",[allMatches]),
 "count-vowels":main("Count directly","For each of n characters, compare against a fixed set of ten letters. Ten checks per character still gives linear time.","The counter and the set of ten letters have fixed size.",[filterVowels]),
 "reverse-string":main("Backward buffer","Append n characters in reverse order. Joining or returning the buffer takes at most another linear pass.","A buffer holds n characters. The reversed string itself also contains n characters.",[buildReverse(false)],"Optimal time"),
 string:main("Mirrored pointers","At most floor(n/2) character pairs are checked. A mismatch can end the scan earlier.","Two moving indices replace a reversed copy.",[buildReverse(true)]),
 "distinct-count":main("Hash set",setTime,setSpace,[duplicateScan(false)]),
 "first-duplicate":main("Seen values",setTime,setSpace,[duplicateScan(true)]),
 "hash-table":main("Increment per key",setTime,"The output map has one entry per distinct key, at most n. Only a few variables are used beyond that map.",[frequency]),
 stack:main("Explicit stack","Push each item once and pop it once. The 2n operations take linear time.","All n entries may be waiting in the stack before the first pop, apart from the returned array.",[],"Baseline",[stackArray]),
 "balanced-parentheses":main("Stack of openings","Every character leads to at most one push or pop, so the work is linear.","A prefix of n opening brackets stores n unmatched positions.",[cancel],"Better",[balance]),
 "next-greater":main("Monotonic stack","Each index enters the stack once and leaves at most once. Across all iterations the inner loop performs at most n pops.","Decreasing input can leave n indices waiting in the stack. The returned array also holds n values.",[greaterScan]),
 queue:main("FIFO queue","Each request enters and leaves once. A deque or a head index gives constant-time removal.","The queue can hold all n pending requests, in addition to the returned service order.",[shiftQueue],"Optimal time"),
 "rotate-queue":main("Rotate one at a time","Building and returning the queue costs O(n). Each of k rotations takes constant time with a deque. JavaScript Array.shift can instead cost O(n) per move.","The queue holds at most n values.",[],"Brute force",[rotation]),
 "last-remaining":main("Simulate eliminations","There are n − 1 eliminations, each taking k deque moves or removals. JavaScript Array.shift can take linear time per removal.","The starting queue holds all n people.",[],"Brute force",[josephus]),
 "list-length":main("Iterative traversal","Each step follows one next link. Visiting n nodes takes n moves plus one final null check. Every link must be inspected.","A head reference and a counter are reused at every node. Neither grows with the length of the list.",[storeNodes(false),recursiveLength]),
 "list-middle":main("Slow and fast pointers","In about n/2 rounds, fast takes two steps and slow takes one. The total work is linear in one traversal.","Two references move along the existing nodes. There is no stored list of references.",[storeNodes(true),twoPassMiddle]),
 "linked-list":main("Reverse links in place","Each of n nodes needs one saved link and one redirected link. No node is visited twice.","The same three references, previous, current and next, are reused throughout.",[stackedReverse]),
 factorial:main("Recursive product","Counting from n down to 0 creates n + 1 calls. Each nonzero call multiplies once.",depth,[],"Baseline",[iterFactorial]),
 recursion:main("Recursive sum",calls,depth,[],"Baseline",[reuse("array","Optimal","Running total","Replace pending calls with a loop. Add each value to a running sum.","O(n)",add,"O(1)",fixed)]),
 "recursive-count":main("Recursive count",calls,depth,[],"Baseline",[itCount]),
 "bubble-sort":main("Early-stop bubble sort","The passes compare n − 1, n − 2, … pairs. The sum is quadratic. One pass without swaps ends sorted input in O(n).","Only the pass bound, index, swap flag and a temporary value are needed.",[simpleSort("bubble")],"Better",[merge]),
 "selection-sort":main("Select one minimum","Scanning the shrinking suffix costs n(n − 1)/2 comparisons. Waiting to swap until the pass ends limits swaps to n − 1.","Just the loop indices, best position and one temporary value are stored.",[simpleSort("selection")],"Better",[merge]),
 "insertion-sort":main("Shift and insert","A reverse-sorted array takes 1 + 2 + … + (n − 1) shifts. Moving a neighbor takes one write per shift. Sorted input takes O(n).","Only one key is held outside the array, alongside fixed indices.",[simpleSort("insertion")],"Better",[merge]),
 "binary-search":main("Halve the interval",halve,indices,[seek("binary-search")]),
 "first-occurrence":main("Lower bound",halve+" One final equality check verifies the candidate.",indices,[seek("first-occurrence")]),
 "upper-bound":main("Upper bound",halve,indices,[seek("upper-bound")]),
 "reverse-array":main("Swap endpoints","Every swap finishes two positions, so floor(n/2) swaps are needed.","Two indices and one temporary value are the only extra storage.",[reuse("stack","Baseline","Use a stack","Push all values and pop them into reverse order. This uses extra space and returns a new array.","O(n)","Each element is pushed once and popped once.","O(n)","The stack holds n values before removal, in addition to the result.")]),
 "two-pointers":main("Move inward","Each unsuccessful test shortens the range by one. At most n − 1 pairs are tested.","Store two indices and a wide sum. Sorted input makes a separate lookup table unnecessary.",[pairs,complements]),
 "move-zeroes":main("Compact in place","Read each value once, then fill at most n remaining slots. The total never exceeds two passes.","The read and write indices reuse the input array.",[bubbleZero,copyZero]),
 "prefix-sum":main("Reuse the previous prefix","The first total is 0. Each of n entries needs just one addition to the previous total.","The output contains n + 1 totals. Only constant working storage is needed beyond that result.",[prefixes]),
 "pivot-index":main("Running left sum","A first pass totals n elements. A second derives the right sum by subtraction at each position.","Three sums and an index replace a table of prefixes.",[pivot(false),pivot(true)]),
 "subarray-count":main("Prefix frequencies","Each prefix needs a constant number of expected constant-time hash operations. The hash table avoids scanning earlier starts.","Store counts for at most n + 1 unique prefixes, including the empty prefix.",[subarrays(true),subarrays(false)]),
 "sliding-window":windowEntry("max"),"minimum-window":windowEntry("min"),"window-evens":windowEntry("even"),
 "row-sums":main("Accumulate by row","Each of r × c cells contributes once. Division identifies the row in constant time.","The output stores r totals for r rows. Extra working storage is constant.",[gridScan(true)]),
 "column-sums":main("Accumulate by column","Each of r × c cells contributes once. A remainder gives its column in constant time.","The output stores c totals for c columns. Extra working storage is constant.",[gridScan(false)]),
 "diagonal-sum":main("Jump along the diagonal","An n × n grid has exactly n main diagonal cells. Their indices are computed directly.","A running sum and fixed indices require no extra grid.",[diagonalScan]),
 "tree-preorder":treeEntry("preorder"),"tree-postorder":treeEntry("postorder"),"tree-inorder":treeEntry("inorder"),
 "test-bit":main("AND mask",maskTime,maskSpace,[arithmeticBit(false)]),
 "toggle-bit":main("XOR mask",maskTime,maskSpace,[arithmeticBit(true)]),
 "count-bits":main("Read and shift","Every right shift removes one bit. A positive n has floor(log₂ n) + 1 bits. Zero takes just the initial check.","The shrinking integer and count need two fixed-width words.",[],"Baseline",[clearBits]),
 gcd:main("Euclid’s algorithm",euclid,registers,[testFactors(false)]),
 lcm:main("Use the GCD",euclid+" One final division and multiplication add constant work.",registers+" The final product fits a wide integer.",[testFactors(true)]),
 "is-prime":main("Stop at the square root","A composite number has a factor at most √n. For a prime we test only 2 through floor(√n).","No list of factors is stored. Just the divisor and input are needed.",[trialPrime],"Better")
};

function bind(id:AlgorithmId,m:Method):Approach{
 const key=m.title.toLowerCase().replace(/[^a-z0-9]+/g,"-");
 if("reuse" in m){
  const other=getAlgorithm(m.reuse)!;
  return {...m,key,source:lang=>sourceCode(m.reuse,lang),run:(input,p)=>Object.freeze({...other.run(input,p),algorithm:id,approach:key})};
 }
 const concept=(getExercise(id)?.spec.concept??foundationLesson(id)?.concept??(id==="binary-search"?"search-invariants":id==="bubble-sort"?"sorting-logic":"window-updates")) as ConceptId;
 const spec={id,rows:m.rows,intuition:m.idea,parameterLabel:getAlgorithm(id)!.parameterLabel,concept};
 const run=traceRunner(spec,(a,k,_,step,done)=>m.play(a,k,step,done));
 return {...m,key,source:lang=>source(spec,lang),run:(input,p)=>Object.freeze({...run(input,p),approach:key})};
}

export function approachesFor(id:AlgorithmId):readonly Approach[]{
 const a=getAlgorithm(id)!;
 const entry=base[id];
 if(!entry)throw new Error("Missing solution profiles for "+id);
 const {before,after,...costs}=entry;
 const reference:Approach={...costs,key:"reference",idea:a.intuition,time:a.time,space:a.space,run:a.run,source:lang=>sourceCode(id,lang)};
 return [...before.map(m=>bind(id,m)),reference,...after.map(m=>bind(id,m))];
}
