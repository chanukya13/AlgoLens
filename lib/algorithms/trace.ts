import type { AlgorithmId, Trace, TraceStep, CodeLine } from "./types.ts";
export const MAX_ARRAY_LENGTH = 24;
// Up to 999 divisor trials, each with a guard, a remainder and an increment.
export const MAX_TRACE_STEPS = 3072;
export const MIN_INT = -2147483648;
export const MAX_INT = 2147483647;
export function assertArray(array: readonly number[]) {
  if (!Array.isArray(array) || array.length > MAX_ARRAY_LENGTH) throw new Error("Enter at most 24 integers.");
  if (Array.from(array).some(n => !Number.isInteger(n) || n < MIN_INT || n > MAX_INT)) throw new Error("All values must be signed 32-bit (Java int) integers (−2,147,483,648 to 2,147,483,647).");
}
export function assertInteger(value: number | undefined, label: string): asserts value is number {
  if (value === undefined || !Number.isInteger(value) || value < MIN_INT || value > MAX_INT) throw new Error(`Enter a valid integer for ${label}.`);
}
export function parseArray(raw: string): number[] {
  if(raw.length>2048)throw new Error("Input is too long. Enter at most 24 integers.");
  const text = raw.trim();
  if (!text || text === "[]") return [];
  const inner = text.startsWith("[") && text.endsWith("]") ? text.slice(1,-1).trim() : text;
  if (!inner) return [];
  const tokens = inner.split(",");
  if (tokens.some(t => !/^[+-]?\d+$/.test(t.trim()))) throw new Error("Use comma-separated integers, e.g. 2, 5, 8. Use [] for an empty array.");
  const values = tokens.map(t => Number(t.trim()));
  assertArray(values);
  return values;
}
export function parseParameter(raw: string, label: string): number {
  if (!/^[+-]?\d+$/.test(raw.trim())) throw new Error(`Enter a whole number for ${label}.`);
  const n = Number(raw.trim()); assertInteger(n,label); return n;
}
export function codeLines(source: readonly (readonly [string,string])[]): readonly CodeLine[] {
  return Object.freeze(source.map(([id,text]) => Object.freeze({id,text})));
}
type StepDraft = Omit<TraceStep,"index"|"terminal"> & {terminal?: boolean};
function freezeDeep<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeDeep(child);
    Object.freeze(value);
  }
  return value;
}
export function traceBuilder(algorithm: AlgorithmId, input: readonly number[], parameter?: number) {
  const steps: TraceStep[] = [];
  const originalInput = [...input];
  return {
    add(draft: StepDraft) {
      if(steps.length>=MAX_TRACE_STEPS)throw new Error("The bounded trace limit was reached. Try a smaller input.");
      if (steps.at(-1)?.terminal) throw new Error("Trace already terminated");
      const step: TraceStep = {
        ...draft, index: steps.length, terminal: draft.terminal ?? false,
        array: [...draft.array], variables: {...draft.variables},
        pointers: draft.pointers.map(p=>({...p})), ranges: draft.ranges.map(r=>({...r})),
        highlights: draft.highlights.map(h=>({...h,indices:[...h.indices]})),
        ...(draft.result ? {result:{...draft.result,value:Array.isArray(draft.result.value)?[...draft.result.value]:draft.result.value}} : {})
      };
      steps.push(freezeDeep(step));
    },
    finish(): Trace {
      if (!steps.length || !steps.at(-1)?.terminal) throw new Error("Trace requires a terminal step");
      return freezeDeep({algorithm,input:{array:originalInput, ...(parameter===undefined?{}:{parameter})},steps:[...steps]});
    }
  };
}
