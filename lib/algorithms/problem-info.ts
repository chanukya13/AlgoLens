import { getExercise } from "./exercises/index.ts";
import type { AlgorithmId, FoundationId, CoreAlgorithmId } from "./types.ts";

export interface ProblemInfo {
 name:string;
 description:string;
 constraints:readonly string[];
 returns:string;
}
const originals:Record<FoundationId|CoreAlgorithmId,ProblemInfo>={
 array:{
  name:"Sum the Array",
  description:"Given an array of integers, find the sum of all its elements. Every position contributes once, including repeated values.",
  constraints:["0 to 24 signed 32-bit integers","Negative values and duplicates are allowed."],
  returns:"The total of the array, or 0 for an empty array."
 },
 string:{
  name:"Check for a Palindrome",
  description:"A palindrome reads the same forward and backward. Decide whether the given string is a palindrome when every character counts.",
  constraints:["0 to 24 printable ASCII characters","Case, spaces and punctuation count."],
  returns:"true if every mirrored pair matches, otherwise false. An empty string is a palindrome."
 },
 "hash-table":{
  name:"Build a Frequency Table",
  description:"Count how many times each distinct integer appears in the array. For example, the two occurrences of 7 in [7, 2, 7] contribute to the same key.",
  constraints:["0 to 24 signed 32-bit integers","The input can be in any order."],
  returns:"A mapping from each value to its count. Key order is irrelevant."
 },
 stack:{
  name:"Reverse Values with a Stack",
  description:"Imagine putting all values on a stack in the given order. Return the order in which they come out when you empty it. The last item added comes out first.",
  constraints:["0 to 24 signed 32-bit integers","The last input value is the initial top of the stack."],
  returns:"The values in the order they leave the stack."
 },
 queue:{
  name:"Process a Queue",
  description:"Requests arrive one at a time. Add each request ID to the back of a queue. After all requests arrive, serve them from the front until the queue is empty.",
  constraints:["0 to 24 integer request IDs","Each request is served once, including repeated IDs."],
  returns:"The request IDs in the order they are served."
 },
 "linked-list":{
  name:"Reverse a Linked List",
  description:"Given the head of a singly linked list, reverse the links between the existing nodes and return the new head. The old head becomes the tail and must point to null.",
  constraints:["0 to 24 nodes, with no cycles","Node values are signed 32-bit integers and can repeat.","Follow-up · Can you use O(1) extra space?"],
  returns:"The list from its new head to its tail. An empty list stays empty."
 },
 recursion:{
  name:"Sum an Array Recursively",
  description:"Return the sum of all the values in the array. Compare what a recursive call must remember with what a loop needs to keep.",
  constraints:["0 to 24 signed 32-bit integers","Start at index 0. Include every element once."],
  returns:"The total, with 0 as the result for an empty array."
 },
 "bubble-sort":{
  name:"Bubble Sort",
  description:"Sort the array from smallest to largest. Explore how swapping neighbors moves a large value toward the end. Compare the two bubble sort variants with merge sort on the same input.",
  constraints:["0 to 24 signed 32-bit integers","Equal values keep their order. Both bubble sorts work in place."],
  returns:"The array after sorting in nondecreasing order."
 },
 "binary-search":{
  name:"Binary Search",
  description:"Find a target value in a sorted array and return its index. Can you use the sorted order to rule out more than one position at a time?",
  constraints:["0 to 24 integers, sorted from smallest to largest","Values and target are signed 32-bit integers.","If the target repeats, any matching index is valid."],
  returns:"A zero-based index of the target, or −1 if absent."
 },
 "two-pointers":{
  name:"Pair Sum in a Sorted Array",
  description:"Determine whether two different positions in a sorted array hold values that add up to the target. Each element can contribute to the pair only once.",
  constraints:["0 to 24 integers in nondecreasing order","Two equal values may be used if their indices differ."],
  returns:"true if a valid pair exists, otherwise false."
 },
 "prefix-sum":{
  name:"Build a Prefix Sum Array",
  description:"Build a list of running totals. The value at position i must equal the sum of the first i elements. Include an initial zero so later range sums take just one subtraction.",
  constraints:["0 to 24 signed 32-bit integers","Include the empty prefix even for an empty input."],
  returns:"An array of n + 1 totals, starting with 0."
 },
 "sliding-window":{
  name:"Maximum Window Sum",
  description:"Find the largest sum of exactly k consecutive values. A window is a block of adjacent elements. Two consecutive windows share k − 1 values.",
  constraints:["1 to 24 signed 32-bit integers","1 ≤ k ≤ array length. All values may be negative."],
  returns:"The largest sum among all complete windows."
 }
};
export function problemInfo(id:AlgorithmId):ProblemInfo{
 if(id in originals)return originals[id as keyof typeof originals];
 return getExercise(id)!.spec;
}
