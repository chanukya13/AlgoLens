import { getAlgorithm } from "./algorithms/index.ts";
import type { AlgorithmId } from "./algorithms/types.ts";
import { isLanguage,type Language } from "./algorithms/languages.ts";
export const PREFERENCES_KEY="algolens-preferences-v1";
export const defaultPreferences:{algorithm:AlgorithmId;language:Language}={algorithm:"digit-sum",language:"java"};
export function isAlgorithm(id:unknown):id is AlgorithmId{return typeof id==="string"&&!!getAlgorithm(id);}
export function decodePreferences(raw:string|null){
 try {const p=JSON.parse(raw??"null");return {algorithm:isAlgorithm(p?.algorithm)?p.algorithm:defaultPreferences.algorithm,language:isLanguage(p?.language)?p.language:defaultPreferences.language};}catch{return {...defaultPreferences};}
}
