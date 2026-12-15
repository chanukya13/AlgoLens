import { course } from "../course/index.ts";
import { sequences } from "./sequences.ts";
import { structures } from "./structures.ts";
import { searchSort } from "./search-sort.ts";
import { patterns } from "./patterns.ts";
import { gridsTrees } from "./grids-trees.ts";
import { numbers } from "./numbers.ts";
import type { Exercise } from "./kit.ts";

export const exercises:readonly Exercise[]=[...sequences,...structures,...searchSort,...patterns,...gridsTrees,...numbers,...course];
export function getExercise(id:string){return exercises.find(e=>e.spec.id===id);}
export {source as exerciseSource} from "./kit.ts";
