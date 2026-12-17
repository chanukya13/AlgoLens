// A calculation belongs to the same snapshot as the highlighted source line.
// These are the values used by the runner, including in a modified experiment.
export type Decision = {
  readonly keyword: "if" | "while" | "for";
  readonly value: boolean;
  readonly yes: string;
  readonly no: string;
};

export type CellRow = {
  readonly name: string;
  readonly values: readonly number[];
  readonly read?: readonly number[];
  readonly write?: number;
  readonly allocate?: boolean;
  // A partially built prefix can have more allocated slots than computed values.
  readonly size?: number;
};

export type Working = {
  readonly expression: string;
  readonly evaluation?: string;
  readonly decision?: Decision;
  readonly next?: string;
  readonly repeat?: boolean;
  readonly rows?: readonly CellRow[];
};

export function check(keyword: Decision["keyword"], expression: string, value: boolean,
                      yes: string, no: string, evaluation?: string): Working {
  return {expression, evaluation, decision: {keyword, value, yes, no}};
}

export function calculate(expression: string, evaluation?: string, next?: string, repeat=false): Working {
  return {expression, evaluation, next, repeat};
}

export function rowOf(name: string, values: readonly number[], options: Omit<CellRow, "name"|"values">={}): CellRow {
  return {name, values: [...values], ...options};
}

export function withRows(work: Working, ...rows: CellRow[]): Working {
  return {...work, rows};
}

// Keep signs unambiguous in substitutions such as 3 + (−2).
export function operand(value: number) {
  return value < 0 ? `(${value})` : String(value);
}

// A single array can highlight a contiguous block ending at the current index.
export function showArray(values: readonly number[]) {
  return (work: Working, index?: number, start = index) => {
    const read = index === undefined || start === undefined ? []
      : Array.from({length:index-start+1},(_,offset)=>start+offset);
    return withRows(work, rowOf("a", values, {read}));
  };
}

// Both rows are copied at the point of execution. In particular, copying back
// into the input must leave earlier frames untouched when the learner rewinds.
export function showBuffer(input:readonly number[], name:string, values:readonly number[], size=input.length) {
  return (work:Working, access:{
    read?:number[]; write?:number; readBuffer?:number[]; writeBuffer?:number; allocate?:boolean
  }={})=>withRows(work,
    rowOf("a",input,{read:access.read,write:access.write}),
    rowOf(name,values,{size,read:access.readBuffer,write:access.writeBuffer,allocate:access.allocate}));
}
