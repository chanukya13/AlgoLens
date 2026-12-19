import { calculate, check, operand, rowOf, withRows, type Working } from "./working.ts";
import {textProblems} from "./topics.ts";
import type { AlgorithmDefinition, CodeLine, FoundationId, Trace, TraceStep, Value } from "./types.ts";
import { assertArray, assertInteger, codeLines, traceBuilder, parseArray as parseIntegerInput } from "./trace.ts";

type Lang = "java"|"python"|"cpp"|"javascript";
type Row = readonly [string,string,string,string,string];
type Mutation = {label:string;lineId:string;lines:readonly [string,string,string,string];why:string;question:string;options:readonly [string,string,string]};
type Teaching = {selection:readonly [string,string,string,string];edge:readonly [string,string,string,string]};
type Lesson = Omit<AlgorithmDefinition,"code"|"run"> & {id:FoundationId;rows:readonly Row[];mutation:Mutation;teaching:Teaching;concept:string};
const row=(id:string,java:string,python:string,cpp:string,js:string):Row=>[id,java,python,cpp,js];
const p=(label:string,array:number[],parameter?:number)=>({label,array,parameter});
const chars=(s:string)=>Array.from(s,c=>c.charCodeAt(0));
const char=(n:number)=>String.fromCharCode(n);
const langIndex={java:1,python:2,cpp:3,javascript:4} as const;
const common={difficulty:"Beginner" as const,time:"O(n)"};
export const foundationLessons: readonly Lesson[]=[
 {...common,id:"array",name:"Array · Traversal",category:"Core structures",description:"Read elements by index and accumulate their total in a single pass.",intuition:"The running sum is the total of exactly the elements already visited.",prerequisites:["Variables","Loops"],space:"O(1)",complexityNote:"Visit each array element once while storing only an index and a running total. Wide sums prevent 32-bit overflow.",presets:[p("Mixed values",[4,2,7,-3,5]),p("All negative",[-3,-2]),p("Empty",[])],concept:"array-traversal",rows:[
 row("signature","long arraySum(int[] a) {","def array_sum(a):","long long arraySum(const std::vector<int>& a) {","function arraySum(a) {"),
 row("init","    long sum = 0;","    total = 0","    long long sum = 0;","    let sum = 0;"),
 row("loop","    for (int i = 0; i < a.length; i++) {","    for i in range(len(a)):","    for (int i = 0; i < (int)a.size(); i++) {","    for (let i = 0; i < a.length; i++) {"),
 row("add","        sum += a[i];","        total += a[i]","        sum += a[i];","        sum += a[i];"),
 row("endloop","    }","","    }","    }"),
 row("done","    return sum;","    return total","    return sum;","    return sum;"),row("end","}","","}","}")],
 mutation:{label:"Subtract instead of add",lineId:"add",lines:["        sum -= a[i];","        total -= a[i]","        sum -= a[i];","        sum -= a[i];"],why:"Subtraction no longer maintains the sum of the visited prefix.",question:"What must happen to each visited value?",options:["Add it to the running total.","Always subtract it.","Ignore the current value."]},
 teaching:{selection:["Compute the total of an unsorted array once. Which technique fits?","Linear traversal","Binary search","Topological sort"],edge:["What is the sum of an empty array?","0","−1","Undefined"]}},
 {...common,id:"string",name:"String · Palindrome",category:"Core structures",description:"Compare characters from both ends to test whether a string reads the same backward.",intuition:"Everything outside the two pointers has already matched.",prerequisites:["Array indices","Character comparison"],inputKind:"text",space:"O(1)",complexityNote:"At most half the characters are compared; two indices use constant auxiliary space. This lesson treats printable ASCII literally, including case and spaces.",presets:[p("Palindrome",chars("radar")),p("Mismatch",chars("hello")),p("One character",chars("a")),p("Empty",[])],concept:"string-indexing",rows:[
 row("signature","boolean palindrome(String s) {","def palindrome(s):","bool palindrome(const std::string& s) {","function palindrome(s) {"),
 row("init","    int l = 0, r = s.length() - 1;","    l, r = 0, len(s) - 1","    int l = 0, r = (int)s.size() - 1;","    let l = 0, r = s.length - 1;"),
 row("loop","    while (l < r) {","    while l < r:","    while (l < r) {","    while (l < r) {"),
 row("compare","        if (s.charAt(l) != s.charAt(r))","        if s[l] != s[r]:","        if (s[l] != s[r])","        if (s[l] !== s[r])"),
 row("reject","            return false;","            return False","            return false;","            return false;"),
 row("move","        l++; r--;","        l, r = l + 1, r - 1","        l++; r--;","        l++; r--;"),
 row("endloop","    }","","    }","    }"),row("done","    return true;","    return True","    return true;","    return true;"),row("end","}","","}","}")],
 mutation:{label:"Reject matching characters",lineId:"compare",lines:["        if (s.charAt(l) == s.charAt(r))","        if s[l] == s[r]:","        if (s[l] == s[r])","        if (s[l] === s[r])"],why:"A palindrome is invalidated by a mismatch, not a match.",question:"Which character pair disproves a palindrome?",options:["Two unequal characters at mirrored positions.","Any pair of equal characters.","The middle character."]},
 teaching:{selection:["Check whether text reads identically from both ends without copying it. Which strategy fits?","Compare mirrored characters","Bubble sort the characters","Count only vowels"],edge:["Is a single character a palindrome?","Yes","No","Only if it is a digit"]}},
 {...common,id:"hash-table",name:"Hash Table · Frequencies",category:"Core structures",description:"Use keys and counts to build a frequency table in one pass.",intuition:"Each key stores exactly the number of occurrences seen so far.",prerequisites:["Array traversal","Key–value pairs"],time:"O(n) expected",space:"O(n)",complexityNote:"Hash map lookup and update take expected constant time; at most n distinct keys are stored. Worst-case performance depends on collisions and implementation.",presets:[p("Repeated values",[2,5,2,3,5,2]),p("All distinct",[1,2,3]),p("Negative keys",[-1,-1,0]),p("Empty",[])],concept:"hash-table",rows:[
 row("signature","Map<Integer, Integer> frequencies(int[] a) {","def frequencies(a):","std::unordered_map<int,int> frequencies(const std::vector<int>& a) {","function frequencies(a) {"),
 row("init","    Map<Integer, Integer> count = new HashMap<>();","    count = {}","    std::unordered_map<int,int> count;","    const count = new Map();"),
 row("loop","    for (int x : a) {","    for x in a:","    for (int x : a) {","    for (const x of a) {"),
 row("add","        count.put(x, count.getOrDefault(x, 0) + 1);","        count[x] = count.get(x, 0) + 1","        count[x]++;","        count.set(x, (count.get(x) ?? 0) + 1);"),
 row("endloop","    }","","    }","    }"),row("done","    return count;","    return count","    return count;","    return count;"),row("end","}","","}","}")],
 mutation:{label:"Count each occurrence twice",lineId:"add",lines:["        count.put(x, count.getOrDefault(x, 0) + 2);","        count[x] = count.get(x, 0) + 2","        count[x] += 2;","        count.set(x, (count.get(x) ?? 0) + 2);"],why:"Every visited entry contributes exactly one occurrence, not two.",question:"What should a new key's first count be?",options:["1","2","0"]},
 teaching:{selection:["Count occurrences of arbitrary signed integers without allocating by their magnitude.","Hash table","Binary search","Stack"],edge:["What does a frequency table contain for empty input?","No keys","A key zero with count one","Every integer key"]}},
 {...common,id:"stack",name:"Stack · LIFO",category:"Core structures",description:"Push values onto a stack and pop them to reverse their order.",intuition:"The newest item is always the next item removed: last in, first out.",prerequisites:["Arrays","Loops"],space:"O(n)",complexityNote:"Each element is pushed and popped once. The stack may contain all n elements, and the output also contains n elements.",presets:[p("Reverse values",[10,20,30,40]),p("Duplicates",[1,2,1]),p("Empty",[])],concept:"stack-lifo",rows:[
 row("signature","List<Integer> reverseWithStack(int[] a) {","def reverse_with_stack(a):","std::vector<int> reverseWithStack(const std::vector<int>& a) {","function reverseWithStack(a) {"),
 row("init","    Deque<Integer> stack = new ArrayDeque<>();","    from collections import deque; stack = deque()","    std::deque<int> stack;","    const stack = [];"),
 row("push","    for (int x : a) stack.addLast(x);","    for x in a: stack.append(x)","    for (int x : a) stack.push_back(x);","    for (const x of a) stack.push(x);"),
 row("output","    List<Integer> out = new ArrayList<>();","    out = []","    std::vector<int> out;","    const out = [];"),
 row("loop","    while (!stack.isEmpty()) {","    while stack:","    while (!stack.empty()) {","    while (stack.length) {"),
 row("pop","        out.add(stack.removeLast());","        out.append(stack.pop())","        out.push_back(stack.back()); stack.pop_back();","        out.push(stack.pop());"),
 row("endloop","    }","","    }","    }"),row("done","    return out;","    return out","    return out;","    return out;"),row("end","}","","}","}")],
 mutation:{label:"Remove the oldest item instead",lineId:"pop",lines:["        out.add(stack.removeFirst());","        out.append(stack.popleft())","        out.push_back(stack.front()); stack.pop_front();","        out.push(stack.shift());"],why:"Removing from the front produces arrival order instead of reversing it.",question:"Which element does pop remove in a stack?",options:["The most recently pushed remaining element.","The oldest element.","The smallest value."]},
 teaching:{selection:["Reverse arrival order using insertions and removals at one end.","Stack","Queue","Hash table"],edge:["What happens when the input has one value?","Output contains that same value","Output is empty","Output contains two copies"]}},
 {...common,id:"queue",name:"Queue · FIFO",category:"Core structures",description:"Enqueue incoming values, then process requests in arrival order.",intuition:"The oldest unprocessed request is at the front of the queue.",prerequisites:["Arrays","Loops"],space:"O(n)",complexityNote:"Every item enters and leaves once. Use a deque or a head index for constant-time removal, rather than shifting an entire array.",presets:[p("Incoming requests",[101,102,103,104]),p("Same priority",[4,4,2]),p("Empty",[])],concept:"queue-fifo",rows:[
 row("signature","List<Integer> process(int[] a) {","def process(a):","std::vector<int> process(const std::vector<int>& a) {","function process(a) {"),
 row("init","    Deque<Integer> q = new ArrayDeque<>();","    from collections import deque; q = deque()","    std::deque<int> q;","    const q = [];"),
 row("push","    for (int x : a) q.addLast(x);","    for x in a: q.append(x)","    for (int x : a) q.push_back(x);","    for (const x of a) q.push(x);"),
 row("output","    List<Integer> out = new ArrayList<>();","    out = []","    std::vector<int> out;","    const out = []; let head = 0;"),
 row("loop","    while (!q.isEmpty()) {","    while q:","    while (!q.empty()) {","    while (head < q.length) {"),
 row("pop","        out.add(q.removeFirst());","        out.append(q.popleft())","        out.push_back(q.front()); q.pop_front();","        out.push(q[head++]);"),
 row("endloop","    }","","    }","    }"),row("done","    return out;","    return out","    return out;","    return out;"),row("end","}","","}","}")],
 mutation:{label:"Process the newest request first",lineId:"pop",lines:["        out.add(q.removeLast());","        out.append(q.pop())","        out.push_back(q.back()); q.pop_back();","        out.push(q[q.length - 1 - head++]);"],why:"Serving the newest remaining request violates FIFO arrival order.",question:"Which remaining request must a FIFO queue serve?",options:["The oldest.","The newest.","The one with largest ID."]},
 teaching:{selection:["Serve requests in the exact order they arrive.","Queue","Stack","Binary search"],edge:["How many dequeue operations are needed for an empty queue?","Zero","One","Two"]}},
 {...common,id:"linked-list",name:"Linked List · Reversal",category:"Core structures",description:"Rewire next pointers one node at a time without losing the remaining list.",intuition:"prev leads the reversed prefix, curr leads the untouched suffix, and next saves the link before rewriting.",prerequisites:["References","Loops","Linked nodes"],space:"O(1)",complexityNote:"Reverse n links in one pass using three node references. The input list is mutated; no extra nodes are allocated by the reversal.",presets:[p("Four nodes",[10,20,30,40]),p("Duplicate node values",[2,2,3]),p("Empty",[])],concept:"linked-list-pointers",rows:[
 row("signature","Node reverseList(Node head) {","def reverse_list(head):","Node* reverseList(Node* head) {","function reverseList(head) {"),
 row("init","    Node prev = null, curr = head;","    prev, curr = None, head","    Node *prev = nullptr, *curr = head;","    let prev = null, curr = head;"),
 row("loop","    while (curr != null) {","    while curr is not None:","    while (curr != nullptr) {","    while (curr !== null) {"),
 row("save","        Node next = curr.next;","        next_node = curr.next","        Node* next = curr->next;","        const next = curr.next;"),
 row("rewire","        curr.next = prev;","        curr.next = prev","        curr->next = prev;","        curr.next = prev;"),
 row("advance","        prev = curr; curr = next;","        prev, curr = curr, next_node","        prev = curr; curr = next;","        prev = curr; curr = next;"),
 row("endloop","    }","","    }","    }"),row("done","    return prev;","    return prev","    return prev;","    return prev;"),row("end","}","","}","}")],
 mutation:{label:"Discard the reversed prefix",lineId:"rewire",lines:["        curr.next = null;","        curr.next = None","        curr->next = nullptr;","        curr.next = null;"],why:"The current node must link to the previously reversed node. Assigning null breaks the reversed chain.",question:"Where must curr.next point before advancing?",options:["prev, the head of the reversed prefix.","Always null.","The original next node."]},
 teaching:{selection:["Reverse links in a singly linked list without allocating new nodes.","Three-pointer reversal","Bubble sort values","Hash each node"],edge:["What should reversing an empty linked list return?","null / None","A new dummy node","The integer zero"]}},
 {...common,id:"recursion",name:"Recursion · Sum",category:"Core structures",description:"Follow nested calls, the base case and unwinding to compute an array sum.",intuition:"sum(i) returns the sum of the suffix beginning at i; the base case returns zero.",prerequisites:["Functions","Array traversal"],space:"O(n)",complexityNote:"There is one call per element plus a base case. The maximum call-stack depth grows linearly with n.",presets:[p("Nested calls",[3,1,4,2]),p("Negative values",[-1,5]),p("Base case",[])],concept:"recursion-stack",rows:[
 row("signature","long sum(int[] a, int i) {","def recursive_sum(a, i=0):","long long sum(const std::vector<int>& a, int i = 0) {","function sum(a, i = 0) {"),
 row("call","    if (i == a.length)","    if i == len(a):","    if (i == (int)a.size())","    if (i === a.length)"),
 row("base","        return 0;","        return 0","        return 0;","        return 0;"),
 row("add","    return (long) a[i] + sum(a, i + 1);","    return a[i] + recursive_sum(a, i + 1)","    return (long long)a[i] + sum(a, i + 1);","    return a[i] + sum(a, i + 1);"),
 row("end","}","","}","}")],
 mutation:{label:"Wrong base case (return 1)",lineId:"base",lines:["        return 1;","        return 1","        return 1;","        return 1;"],why:"The empty suffix contributes zero, the additive identity. Returning one adds a phantom element.",question:"What should the empty suffix contribute to a sum?",options:["Zero.","One.","The first array value."]},
 teaching:{selection:["Learn how a function solves a smaller suffix and combines its result.","Recursion","Hash table","Bubble sort"],edge:["How many calls occur for an empty array?","One base-case call","Zero calls","An infinite number"]}},
 {...common,id:"two-pointers",name:"Two Pointers · Pair Sum",category:"Problem-solving patterns",description:"Find two distinct indices in a sorted array whose values add to a target.",intuition:"If the sum is too small, advance the left pointer; if too large, retreat the right pointer.",prerequisites:["Array indices","Sorted order","Comparisons"],parameterLabel:"Target sum",space:"O(1)",complexityNote:"Each move shrinks the search interval by one. The algorithm needs two indices and a wide sum, not a nested search.",presets:[p("Find a pair",[1,2,4,6,9],10),p("No match",[1,3,5],4_000),p("Duplicates",[2,2,3],4),p("Too short",[5],10)],concept:"two-pointer-search",rows:[
 row("signature","boolean hasPair(int[] a, int target) {","def has_pair(a, target):","bool hasPair(const std::vector<int>& a, int target) {","function hasPair(a, target) {"),
 row("init","    int l = 0, r = a.length - 1;","    l, r = 0, len(a) - 1","    int l = 0, r = (int)a.size() - 1;","    let l = 0, r = a.length - 1;"),
 row("loop","    while (l < r) {","    while l < r:","    while (l < r) {","    while (l < r) {"),
 row("compare","        long sum = (long)a[l] + a[r];","        total = a[l] + a[r]","        long long sum = (long long)a[l] + a[r];","        const sum = a[l] + a[r];"),
 row("match","        if (sum == target) return true;","        if total == target: return True","        if (sum == target) return true;","        if (sum === target) return true;"),
 row("left","        if (sum < target) l++;","        if total < target: l += 1","        if (sum < target) l++;","        if (sum < target) l++;"),
 row("right","        else r--;","        else: r -= 1","        else r--;","        else r--;"),
 row("endloop","    }","","    }","    }"),row("done","    return false;","    return False","    return false;","    return false;"),row("end","}","","}","}")],
 mutation:{label:"Accept sums greater than target",lineId:"match",lines:["        if (sum > target) return true;","        if total > target: return True","        if (sum > target) return true;","        if (sum > target) return true;"],why:"A valid pair must sum to exactly the target. A larger sum is a signal to move the right pointer.",question:"What should a sum larger than the target mean?",options:["Move the right pointer left.","Return true immediately.","Move both pointers outside the array."]},
 teaching:{selection:["Find whether a sorted array contains two distinct values summing to a target in constant extra space.","Two pointers","Bubble sort","Nested full scan"],edge:["Can an array with one element contain a pair of distinct indices?","No","Yes if twice the value equals target","Always"]}},
 {...common,id:"prefix-sum",name:"Prefix Sum · Running Totals",category:"Problem-solving patterns",description:"Precompute cumulative totals so any contiguous range sum is a subtraction.",intuition:"prefix[i] is the sum of the first i elements, so sum(l..r) = prefix[r+1] − prefix[l].",prerequisites:["Array traversal","Arithmetic"],space:"O(n)",complexityNote:"Build n+1 totals in O(n) time and space; after preprocessing, each valid range sum is O(1).",presets:[p("Mixed values",[3,1,4,-2,5]),p("Negative values",[-4,-2]),p("Empty",[])],concept:"prefix-sums",rows:[
 row("signature","long[] prefixSum(int[] a) {","def prefix_sum(a):","std::vector<long long> prefixSum(const std::vector<int>& a) {","function prefixSum(a) {"),
 row("init","    long[] prefix = new long[a.length + 1];","    prefix = [0] * (len(a) + 1)","    std::vector<long long> prefix(a.size() + 1, 0);","    const prefix = Array(a.length + 1).fill(0);"),
 row("loop","    for (int i = 0; i < a.length; i++) {","    for i in range(len(a)):","    for (int i = 0; i < (int)a.size(); i++) {","    for (let i = 0; i < a.length; i++) {"),
 row("add","        prefix[i + 1] = prefix[i] + a[i];","        prefix[i + 1] = prefix[i] + a[i]","        prefix[i + 1] = prefix[i] + a[i];","        prefix[i + 1] = prefix[i] + a[i];"),
 row("endloop","    }","","    }","    }"),row("done","    return prefix;","    return prefix","    return prefix;","    return prefix;"),row("end","}","","}","}")],
 mutation:{label:"Forget the previous prefix",lineId:"add",lines:["        prefix[i + 1] = a[i];","        prefix[i + 1] = a[i]","        prefix[i + 1] = a[i];","        prefix[i + 1] = a[i];"],why:"A prefix represents all preceding values, not just the current entry.",question:"How is prefix[i + 1] derived?",options:["prefix[i] + a[i]","a[i] alone","prefix[i] − a[i]"]},
 teaching:{selection:["Answer many range-sum queries on a fixed array after one preprocessing pass.","Prefix sums","Bubble sort","Binary search"],edge:["What is the prefix array for empty input?","[0]","[]","[1]"]}}
];

export function foundationLesson(id:string){return foundationLessons.find(l=>l.id===id);}
export function foundationCode(id:FoundationId,language:Lang="java",mutated=false):readonly CodeLine[]{
 const l=foundationLesson(id)!;const index=langIndex[language];
 const imports:Partial<Record<Lang,string>>=language==="cpp"?{cpp:id==="string"?"#include <string>":id==="hash-table"?"#include <vector>\n#include <unordered_map>":id==="stack"||id==="queue"?"#include <vector>\n#include <deque>":id==="linked-list"?"struct Node { int value; Node* next; };":"#include <vector>"}:language==="java"?{java:id==="stack"||id==="queue"||id==="hash-table"?"// Requires import java.util.*;":id==="linked-list"?"// Node has int value and Node next fields.":""}:id==="linked-list"?{[language]:"# Node objects have value and next fields."}: {};
 const pre=imports[language];
 return codeLines([...(pre?pre.split("\n").map((line,i)=>["imports-"+i,language==="javascript"?line.replace(/^#/,"//"):line] as const):[]),...l.rows.filter(r=>r[index]!=="" ).map(r=>[r[0],mutated&&r[0]===l.mutation.lineId?l.mutation.lines[index-1]:r[index]] as const)]);
}
export function formatLessonInput(id:string,array:readonly number[]):string{return textProblems.has(id)?array.map(char).join(""):array.length?array.join(", "):"[]";}
export function parseLessonInput(id:string,raw:string):number[]{
 if(!textProblems.has(id))return parseIntegerInput(raw);
 if(raw.length>24)throw new Error("Enter at most 24 characters.");
 if(!/^[\x20-\x7E]*$/.test(raw))throw new Error("Use printable ASCII characters (letters, digits, spaces or punctuation).");
 return chars(raw);
}
export function runFoundation(id:FoundationId,input:readonly number[],parameter?:number,mutated=false):Trace{
 assertArray(input);
 if(id==="string"&&input.some(n=>n<32||n>126))throw new Error("Use printable ASCII characters.");
 if(id==="two-pointers"){assertInteger(parameter,"Target sum");if(input.some((x,i)=>i>0&&x<input[i-1]))throw new Error("Two Pointers requires a sorted (nondecreasing) array.");}
 const lesson=foundationLesson(id)!;const a=[...input],b=traceBuilder(id,a,parameter);
 let work:Working|undefined;
 let variables:Record<string,Value>={},structure:TraceStep["structure"]|undefined;
 const add=(lineId:string,action:string,reasoning:string,indices:number[]=[],pointers:TraceStep["pointers"]=[],prediction?:TraceStep["prediction"],result?:TraceStep["result"])=>b.add({lineId,array:a,work,variables,pointers,highlights:indices.length?[{indices,kind:"compare"}]:[],ranges:[],structure:structure?{...structure,items:structure.items.map(x=>({...x}))}:undefined,action,reasoning,invariant:mutated?"Reference invariant: "+lesson.intuition:lesson.intuition,prediction,terminal:!!result,result});
 const end=(line:string,label:string,value:number|string|readonly number[],detail:string)=>add(line,label,detail,[],[],undefined,{kind:"completed",label,value,detail});
 const predict=(prompt:string,answer:number)=>({prompt,answer,concept:lesson.concept});
 const ptr=(name:string,index:number,tone:"teal"|"amber"|"blue"|"purple"="teal")=>({name,index,tone});
 const cells=(label:string,kind:NonNullable<TraceStep["structure"]>["kind"],items:readonly (number|string)[],tags?:readonly string[])=>({label,kind,items:items.map((value,i)=>({label:tags?.[i]??String(i),value}))});
 if(id==="array"){
  let sum=0;
  variables={sum,i:null};
  work=withRows(calculate("sum = 0"),rowOf("a",a));
  add("init","Start at zero","We have not read any values yet.");
  for(let i=0;;i++){
   const inside=i<a.length;
   variables={sum,i,...(inside?{value:a[i]}:{})};
   const row=rowOf("a",a,{read:inside?[i]:[]});
   work=withRows(check("for",`${i} < ${a.length}`,inside,"Read a[i]","Return sum"),row);
   add("loop",inside?"Visit index "+i:"Stop at the end",inside?"The index is inside the array. Read the highlighted value.":"There is no element at this index. Leave the loop.",inside?[i]:[],inside?[ptr("i",i)]:[]);
   if(!inside)break;
   const before=sum;
   sum+=mutated?-a[i]:a[i];
   variables={sum,i,value:a[i]};
   work=withRows(calculate(`${before} ${mutated?"−":"+"} ${operand(a[i])}`,`sum = ${sum}`),row);
   add("add","Update the running total",mutated?"This variant subtracts the value.":"Add the highlighted value, then advance to the next index.",[i],[ptr("i",i)],predict("What will the running total become?",sum));
  }
  variables={sum};
  work=withRows(calculate(`return ${sum}`),rowOf("a",a));
  end("done","Array sum",sum,mutated?"Each value was subtracted instead of added.":"Each element has been visited exactly once.");
 }else if(id==="string"||id==="two-pointers"){
  let l=0,r=a.length-1,comparisons=0;const string=id==="string";
  const state=(compared=false)=>({l,r,comparisons,...(string?{left:l<=r?char(a[l]):null,right:l<=r?char(a[r]):null}:{target:parameter!,sum:compared&&l<r?a[l]+a[r]:null})});
  variables=state();add("init","Create two pointers","Start at opposite ends so the candidate interval can shrink.",[],[ptr("l",l),ptr("r",r,"amber")]);
  while(l<r){variables=state();add("loop","Inspect the remaining interval","Two distinct positions remain.",[l,r],[ptr("l",l),ptr("r",r,"amber")]);comparisons++;variables=state(true);
   const sum=a[l]+a[r],match=string?a[l]===a[r]:sum===parameter;
   add("compare",string?"Compare mirrored characters": "Calculate pair sum",string?char(a[l])+" and "+char(a[r])+(match?" match.":" differ."):a[l]+" + "+a[r]+" = "+sum+".",[l,r],[ptr("l",l),ptr("r",r,"amber")],predict(string?"Do the characters match? Enter 1 for yes, 0 for no.":"What is the sum of the two pointed values?",string?Number(match):sum));
   if(string?(mutated?match:!match):(mutated?sum>parameter!:match)){end(string?"reject":"match",string?"Not a palindrome":"Pair found",string?"false":"true",mutated?"The modified condition triggers this return.":string?"A mirrored mismatch proves the string is not a palindrome.":"The two distinct indices sum to the target.");return b.finish();}
   if(string){l++;r--;variables=state();add("move","Move both pointers inward",mutated?"The modified condition did not reject this pair.":"A matched pair needs no further checking.",[],[ptr("l",l),ptr("r",r,"amber")],predict("What will the left pointer index become?",l));}
   else{const left=sum<parameter!;if(left)l++;else r--;variables=state();add(left?"left":"right",left?"Advance left":"Retreat right",left?"A larger left value can increase the sum.":"A smaller right value can decrease the sum.",[],[ptr("l",l),ptr("r",r,"amber")],predict("What will the "+(left?"left":"right")+" pointer index become?",left?l:r));}
  }
  end("done",string?"Palindrome":"No pair found",string?"true":"false",mutated?"The modified comparison exhausted the candidate interval.":string?"All mirrored pairs have matched.":"The pointers met or crossed without finding a pair.");
 }else if(id==="hash-table"){
  const count=new Map<number,number>();const show=()=>{structure={kind:"table",label:"Hash map · key → count",items:[...count].map(([key,value])=>({label:String(key),value}))};};
  variables={distinct:0,x:null,count:null};show();add("init","Create an empty hash map","A key maps to its observed frequency.");
  for(let i=0;i<a.length;i++){const x=a[i],old=count.get(x)??0;variables={distinct:count.size,x,count:old};add("loop","Look up "+x,"Absent keys start at zero.",[i],[ptr("i",i)]);const next=old+(mutated?2:1);count.set(x,next);show();variables={distinct:count.size,x,count:next};add("add","Update frequency",old+" becomes "+next+".",[i],[ptr("i",i)],predict("What will the count of "+x+" become?",next));}
  end("done","Frequency table",JSON.stringify(Object.fromEntries(count)),mutated?"Every occurrence was counted twice.":"Each key records its observed count.");
 }else if(id==="prefix-sum"){
  const prefix=[0], size=a.length+1;
  const table=(active?:number,write?:number,allocate=false)=>rowOf("prefix",prefix,{size,read:active===undefined?[]:[active],write,allocate});
  variables={i:null,prefix:0};
  structure=cells("Prefix totals (prefix[0] = 0)","sequence",prefix);
  work=withRows(calculate(`${a.length} + 1 = ${size} slots`),rowOf("a",a),table(undefined,undefined,true));
  add("init","Create the prefix array","Start every slot at 0. The first slot stands for the sum before reading any values.");
  for(let i=0;;i++){
   const inside=i<a.length;
   const input=rowOf("a",a,{read:inside?[i]:[]});
   variables={i,...(inside?{value:a[i]}:{}),prefix:prefix[i]};
   work=withRows(check("for",`${i} < ${a.length}`,inside,"Add one value","Return prefix"),input,table());
   add("loop",inside?"Read index "+i:"Finish the loop",inside?"The next sum belongs one slot to the right because prefix[0] is the empty sum.":"Every input has been read.",inside?[i]:[],inside?[ptr("i",i)]:[]);
   if(!inside)break;
   prefix.push((mutated?0:prefix[i])+a[i]);
   structure=cells("Prefix totals","sequence",prefix);
   variables={i,value:a[i],prefix:prefix[i+1]};
   work=withRows(calculate(mutated?String(a[i]):`${prefix[i]} + ${operand(a[i])}`,`prefix[${i+1}] = ${prefix[i+1]}`),
     input,table(mutated?undefined:i,i+1));
   add("add","Write prefix["+(i+1)+"]",mutated?"This mutation drops the previous total.":`Add a[${i}] to prefix[${i}]. The new cell stores the sum of the first ${i+1} ${i?"values":"value"}.`,[i],[ptr("i",i)],predict("What will prefix["+(i+1)+"] become?",prefix[i+1]));
  }
  variables={length:size};
  work=withRows(calculate("return prefix"),rowOf("a",a),table());
  end("done","Prefix array",prefix,mutated?"The previous prefix was omitted.":"Each slot counts one more input than the slot before it. Subtract two prefix totals to find the sum between them.");
 }else if(id==="stack"||id==="queue"){
  const stack=id==="stack",q:number[]=[],out:number[]=[];
  let allocated=false;
  const show=()=>{structure={kind:stack?"stack":"queue",label:stack?"Stack · top at right":"Queue · front at left",items:q.map((value,i)=>({value,label:stack?(i===q.length-1?"top":String(i)):(i===0?"front":i===q.length-1?"rear":String(i))})),output:allocated?[...out]:undefined};};
  variables={size:0,removed:null,processed:0};show();add("init","Create empty "+id,"Start with no pending elements.");
  for(let i=0;i<a.length;i++){q.push(a[i]);show();variables={size:q.length,removed:null,processed:0};add("push",stack?"Push "+a[i]:"Enqueue "+a[i],"Append to the same end each time.",[i],[ptr("i",i)],predict("What will the "+id+" size become?",q.length));}
  allocated=true;show();
  add("output","Create an empty output","Removed items will be recorded in processing order.");
  while(q.length){add("loop","Check pending elements","Remove only when the structure is nonempty.");const fromBack=stack!==mutated;const value=(fromBack?q.pop():q.shift())!;out.push(value);show();variables={size:q.length,removed:value,processed:out.length};add("pop",stack?"Pop "+value:"Dequeue "+value,fromBack?"Remove the newest remaining item.":"Remove the oldest remaining item.",[],[],predict("Which value will be removed next?",value));}
  end("done","Output order",out,mutated?"The variant removed from the wrong end.":stack?"LIFO reverses arrival order.":"FIFO preserves arrival order.");
 }else if(id==="linked-list"){
  const links=a.map((_,i)=>i+1<a.length?i+1:-1);let prev=-1,curr=a.length?0:-1,next=-1;
  const show=()=>{structure={kind:"list",label:"Node links · each value has a next reference",items:a.map((value,i)=>({value,label:"node "+i,next:links[i]===-1?"null":"node "+links[i]}))};variables={prev:prev<0?"null":"node "+prev,curr:curr<0?"null":"node "+curr,next:next<0?"null":"node "+next};};
  show();add("init","Initialize node references","prev starts at null, curr at the head.",[],[ptr("curr",curr)]);
  while(curr>=0){show();add("loop","Visit node "+curr,"The current node is still in the untouched suffix.",[curr],[ptr("curr",curr)]);next=links[curr];show();add("save","Save the next reference","Keep access to the remaining list before overwriting a link.",[curr],[ptr("curr",curr),ptr("next",next,"amber")]);links[curr]=mutated?-1:prev;show();add("rewire","Redirect next",mutated?"Point to null instead of the reversed prefix.":"Point this node to prev, joining the reversed prefix.",[curr],[ptr("curr",curr)],predict("Which node index will the new link target? Enter −1 for null.",links[curr]));prev=curr;curr=next;show();add("advance","Advance references","prev becomes the node just rewritten; curr advances to the saved next node.",[],[ptr("prev",prev,"blue"),ptr("curr",curr)]);}
  const out:number[]=[];for(let node=prev;node>=0;node=links[node])out.push(a[node]);end("done","Reversed list",out,mutated?"The returned head has lost the earlier nodes.":"The prev reference is now the head of the returned list.");
 }else if(id==="recursion"){
  const frames:number[]=[];
  const show=(i:number,value:number|null)=>{structure=cells("Call stack · newest frame at right","stack",frames.map(x=>"sum("+x+")"),frames.map((_,j)=>j===frames.length-1?"top":String(j)));variables={i,depth:frames.length,returned:value};};
  function recurse(i:number):number{frames.push(i);show(i,null);add("call","Enter sum("+i+")",i===a.length?"The suffix is empty: the base case is reached.":"The call must solve a smaller suffix.",i<a.length?[i]:[],[],predict("What will the call-stack depth become?",frames.length));if(i===a.length){const value=mutated?1:0;frames.pop();show(i,value);add("base","Return from base case",mutated?"A nonzero base case adds an extra value.":"An empty suffix contributes zero.",[],[],predict("What will the base case return?",value));return value;}const tail=recurse(i+1);const value=a[i]+tail;frames.pop();show(i,value);add("add","Unwind sum("+i+")","Combine "+a[i]+" with the returned suffix total "+tail+".",[i],[ptr("i",i)],predict("What will this call return?",value));return value;}
  const result=recurse(0); // The final return is the same source line; mark an immutable terminal state.
  end(a.length?"add":"base","Recursive sum",result,"All recursive calls have returned.");
 }
 return b.finish();
}
export const foundationDefinitions:readonly AlgorithmDefinition[]=foundationLessons.map(l=>({...l,code:foundationCode(l.id),run:(a,p)=>runFoundation(l.id,a,p)}));
