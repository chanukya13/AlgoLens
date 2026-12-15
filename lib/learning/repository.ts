import { orderedModels, type ModelId } from "../algorithms/topics.ts";
import { getAlgorithm } from "../algorithms/index.ts";
import { conceptIds,type LearningEvent,type Source,type Outcome,type Dimension } from "./models.ts";
export const STORAGE_KEY="algolens-learning";
export const VERSION=2;
export interface LearningData { readonly version:2; readonly events:readonly LearningEvent[]; readonly completed:readonly ModelId[]; readonly solved?:readonly ModelId[] }
export const emptyData=():LearningData=>({version:2,events:[],completed:[]});
export interface StorageLike { getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void; }
const sources:Source[]=["prediction","debug","experiment","challenge","mastery"];
const outcomes:Outcome[]=["correct","incorrect","skipped","observed"];
const dimensions:Dimension[]=["execution","selection","debugging","complexity","edge-cases"];
function validEvent(value:unknown):value is LearningEvent {
  if(!value||typeof value!=="object")return false;
  const e=value as LearningEvent;
  return typeof e.id==="string"&&typeof e.sessionId==="string"&&typeof e.questionId==="string"&&Number.isFinite(e.timestamp)&&e.timestamp>=0&&sources.includes(e.source)&&outcomes.includes(e.outcome)&&(e.algorithm===null||!!getAlgorithm(e.algorithm))&&Array.isArray(e.concepts)&&e.concepts.length>0&&e.concepts.every(c=>conceptIds.includes(c))&&typeof e.detail==="string"&&(e.dimension===undefined||dimensions.includes(e.dimension));
}
export function recordSolve(data:LearningData,id:ModelId):LearningData{
  const solved=new Set(data.solved);
  solved.add(id);
  return {...data,solved:orderedModels.filter(m=>solved.has(m))};
}
export function toggleLesson(data:LearningData,id:ModelId):LearningData{
  const completed=new Set(data.completed);
  if(completed.has(id))completed.delete(id);
  else completed.add(id);
  return {...data,completed:orderedModels.filter(m=>completed.has(m))};
}
export function appendEvents(data:LearningData,events:readonly LearningEvent[]):LearningData {
  const map=new Map(data.events.map(e=>[e.id,e]));
  for(const e of events)if(validEvent(e)&&!map.has(e.id))map.set(e.id,e);
  return {...data,events:[...map.values()].sort((a,b)=>a.timestamp-b.timestamp)};
}
export function decodeData(raw:string|null):LearningData {
  if(!raw)return emptyData();
  try{
    const value=JSON.parse(raw);
    if(!value||typeof value!=="object"||!Array.isArray(value.events))return emptyData();
    if(value.version===2){
      const ids=new Set(Array.isArray(value.completed)?value.completed:[]);
      const solved=new Set(Array.isArray(value.solved)?value.solved:[]);
      return appendEvents({...emptyData(),completed:orderedModels.filter(id=>ids.has(id)),...(solved.size?{solved:orderedModels.filter(id=>solved.has(id))}:{})},value.events.filter(validEvent));
    }
    if(value.version===1){
      const migrated=value.events.map((e:unknown)=>{
        if(!e||typeof e!=="object")return null;
        const x=e as Record<string,unknown>;
        return {...x,outcome:typeof x.correct==="boolean"?(x.correct?"correct":"incorrect"):x.outcome};
      }).filter(validEvent);
      return appendEvents(emptyData(),migrated);
    }
    return emptyData();
  }catch{return emptyData();}
}
export class LearningRepository {
  private readonly storage:StorageLike;
  private readonly key:string;
  constructor(storage:StorageLike,key=STORAGE_KEY){this.storage=storage;this.key=key;}
  load():LearningData{return decodeData(this.storage.getItem(this.key));}
  save(data:LearningData){this.storage.setItem(this.key,JSON.stringify(data));}
  reset(){this.storage.removeItem(this.key);return emptyData();}
}
