export type CoreAlgorithmId = "binary-search" | "bubble-sort" | "sliding-window";
export type FoundationId = "array"|"string"|"hash-table"|"stack"|"queue"|"linked-list"|"recursion"|"two-pointers"|"prefix-sum";
export type AlgorithmId = import("./topics.ts").ModelId;
export type ExerciseId = Exclude<AlgorithmId,CoreAlgorithmId|FoundationId>;
export type Value = number | string | boolean | null;
export type Pointer = { readonly name: string; readonly index: number; readonly tone: "teal" | "amber" | "blue" | "purple" };
export type Range = { readonly start: number; readonly end: number; readonly kind: "search" | "sorted" | "window" };
export type Highlight = { readonly indices: readonly number[]; readonly kind: "compare" | "swap" | "found" | "outgoing" | "incoming" | "active" };
export type Result = { readonly kind: "found" | "not-found" | "sorted" | "maximum" | "completed" | "error" | "limit"; readonly label: string; readonly value: number | string | readonly number[]; readonly detail: string };
export interface TraceStep {
  readonly index: number;
  readonly lineId: string;
  readonly work?: import("./working.ts").Working;
  readonly buffers?: readonly import("./working.ts").CellRow[];
  readonly array: readonly number[];
  readonly pointers: readonly Pointer[];
  readonly variables: Readonly<Record<string, Value>>;
  readonly ranges: readonly Range[];
  readonly highlights: readonly Highlight[];
  readonly action: string;
  readonly reasoning: string;
  readonly invariant?: string;
  readonly structure?: {readonly kind:"table"|"stack"|"queue"|"list"|"sequence";readonly label:string;readonly items:readonly {readonly label:string;readonly value:number|string;readonly next?:string}[];readonly columns?:number; readonly active?:number;readonly output?:readonly number[]};
  readonly gridColumns?: number;
  readonly treeVisited?: readonly number[];
  readonly bits?: {readonly value:number; readonly position?:number};
  readonly prediction?: {readonly prompt:string;readonly answer:number;readonly concept:string};
  readonly terminal: boolean;
  readonly result?: Result;
}
export interface Trace {
  readonly approach?:string;
  readonly algorithm: AlgorithmId;
  readonly input: { readonly array: readonly number[]; readonly parameter?: number };
  readonly steps: readonly TraceStep[];
}
export interface CodeLine { readonly id: string; readonly text: string }
export interface Preset { readonly label: string; readonly array: readonly number[]; readonly parameter?: number }
export interface AlgorithmDefinition {
  id: AlgorithmId; name: string; category: string; difficulty: "Beginner" | "Intermediate";
  description: string; intuition: string; prerequisites: readonly string[];
  time: string; space: string; complexityNote: string; parameterLabel?: string; inputKind?: "text";
  code: readonly CodeLine[]; presets: readonly Preset[];
  run: (array: readonly number[], parameter?: number) => Trace;
}
