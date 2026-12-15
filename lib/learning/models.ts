import type { AlgorithmId } from "../algorithms/types.ts";
export const concepts = {
  "pointer-updates": { name:"Pointer updates", description:"Move indices without skipping candidates or repeating a state.", algorithm:"binary-search" },
  "loop-boundaries": { name:"Loop boundaries", description:"Use inclusive/exclusive bounds correctly and make progress.", algorithm:"binary-search" },
  "comparison-conditions": { name:"Comparison conditions", description:"Connect comparisons to the next decision.", algorithm:"binary-search" },
  "search-invariants": { name:"Search-space invariants", description:"Preserve a possible target while shrinking the search range.", algorithm:"binary-search" },
  "sorting-logic": { name:"Sorting logic", description:"Understand adjacent swaps and the fixed suffix.", algorithm:"bubble-sort" },
  "window-updates": { name:"Sliding-window updates", description:"Keep the running sum equal to the current window.", algorithm:"sliding-window" },
  "edge-cases": { name:"Edge-case handling", description:"Reason about empty, singleton, duplicate and negative inputs.", algorithm:"binary-search" },
  "array-traversal": {name:"Array traversal",description:"Visit each index and update an accumulator.",algorithm:"array"},
  "string-indexing": {name:"String indexing",description:"Compare characters at mirrored indices.",algorithm:"string"},
  "hash-table": {name:"Hash table frequencies",description:"Track the exact count for each distinct key.",algorithm:"hash-table"},
  "stack-lifo": {name:"Stack LIFO",description:"Remove the most recently inserted item.",algorithm:"stack"},
  "queue-fifo": {name:"Queue FIFO",description:"Serve the oldest unprocessed item first.",algorithm:"queue"},
  "linked-list-pointers": {name:"Linked list pointers",description:"Save and rewire next references without losing nodes.",algorithm:"linked-list"},
  "recursion-stack": {name:"Recursion and call stack",description:"Use a correct base case and combine returned subproblem results.",algorithm:"recursion"},
  "two-pointer-search": {name:"Two-pointer search",description:"Use sorted order to shrink the pair search interval.",algorithm:"two-pointers"},
  "prefix-sums": {name:"Prefix sums",description:"Maintain cumulative sums and answer range queries by subtraction.",algorithm:"prefix-sum"},
  "matrix-indexing": {name:"Matrix indexing",description:"Translate a row and column to the correct position in a grid.",algorithm:"row-sums"},
  "tree-traversal": {name:"Tree traversal",description:"Choose when to visit each parent relative to its children.",algorithm:"tree-preorder"},
  "bit-masks": {name:"Bit masks",description:"Select a bit by its position from the right.",algorithm:"test-bit"},
  "divisibility": {name:"Divisibility",description:"Use remainders to recognize divisors and common factors.",algorithm:"gcd"},
  "algorithm-selection": { name:"Algorithm selection", description:"Choose a strategy given constraints and prerequisites.", algorithm:null },
  "complexity": { name:"Complexity reasoning", description:"Connect work and storage to input size.", algorithm:null },
} as const;
export type ConceptId=keyof typeof concepts;
export const conceptIds=Object.keys(concepts) as ConceptId[];
export type Source="prediction"|"debug"|"experiment"|"challenge"|"mastery";
export type Outcome="correct"|"incorrect"|"skipped"|"observed";
export type Dimension="execution"|"selection"|"debugging"|"complexity"|"edge-cases";
export interface LearningEvent {
  readonly id:string; readonly sessionId:string; readonly questionId:string; readonly timestamp:number;
  readonly source:Source; readonly algorithm:AlgorithmId|null; readonly concepts:readonly ConceptId[];
  readonly outcome:Outcome; readonly detail:string; readonly dimension?:Dimension;
}
export interface Question {
  readonly id:string; readonly prompt:string; readonly context?:string;
  readonly kind:"choice"|"number"; readonly options?:readonly {value:string;label:string}[];
  readonly answer:string; readonly explanation:string; readonly concepts:readonly ConceptId[];
  readonly dimension:Dimension;
}
export interface Grade { readonly correct:boolean; readonly answer:string; readonly explanation:string }
export function gradeQuestion(question:Question,response:string):Grade {
  const input=response.trim();
  const correct=question.kind==="number"?/^[+-]?\d+$/.test(input)&&Number.isSafeInteger(Number(input))&&Number(input)===Number(question.answer):input===question.answer;
  const answer=question.options?.find(o=>o.value===question.answer)?.label??question.answer;
  return {correct,answer,explanation:question.explanation};
}
export function createSessionId(prefix:string):string {
  return prefix+"-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
}
export function makeEvent(input:Omit<LearningEvent,"id"|"timestamp">,timestamp=Date.now()):LearningEvent {
  return {...input,id:input.sessionId+":"+input.questionId,timestamp};
}
export function questionEvent(q:Question,response:string|null,sessionId:string,source:Source,algorithm:AlgorithmId|null):LearningEvent {
  return makeEvent({sessionId,questionId:q.id,source,algorithm,concepts:q.concepts,outcome:response===null?"skipped":gradeQuestion(q,response).correct?"correct":"incorrect",detail:q.prompt,dimension:q.dimension});
}
