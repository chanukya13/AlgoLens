import { binaryDefinition } from "./binary-search.ts";
import { bubbleDefinition } from "./bubble-sort.ts";
import { windowDefinition } from "./sliding-window.ts";
import { foundationDefinitions } from "./foundations.ts";
import type { AlgorithmDefinition } from "./types.ts";
import { exercises } from "./exercises/index.ts";
import { orderedModels } from "./topics.ts";
const definitions: readonly AlgorithmDefinition[] = [...foundationDefinitions,bubbleDefinition,binaryDefinition,windowDefinition,...exercises.map(e=>e.definition)];
const byId=new Map<string,AlgorithmDefinition>(definitions.map(d=>[d.id,d]));
export const algorithms:readonly AlgorithmDefinition[]=orderedModels.map(id=>{
 const definition=byId.get(id);
 if(!definition)throw new Error("Missing lesson for "+id);
 return definition;
});
export function getAlgorithm(id:string){return byId.get(id);}
