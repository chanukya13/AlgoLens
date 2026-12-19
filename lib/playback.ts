import type { TraceStep } from "./algorithms/types.ts";

export function stepDuration(step:TraceStep|null){
  return step?.work ? (step.work.decision ? 2900 : 2400) : 2100;
}

export interface PlaybackState { readonly index:number; readonly length:number; readonly playing:boolean; readonly speed:number; }
export type PlaybackAction = {type:"next"|"previous"|"tick"|"play"|"pause"|"restart"} | {type:"reset";length:number} | {type:"seek";index:number} | {type:"speed";speed:number};
export function createPlayback(length:number):PlaybackState {return {index:0,length:Math.max(1,length),playing:false,speed:1};}
export function playbackReducer(state:PlaybackState,action:PlaybackAction):PlaybackState {
  const last=state.length-1;
  switch(action.type){
    case "reset": return {...createPlayback(action.length),speed:state.speed};
    case "speed": return {...state,speed:[0.5,1,1.5,2,3].includes(action.speed)?action.speed:state.speed};
    case "play": return last===0?state:{...state,index:state.index===last?0:state.index,playing:true};
    case "pause": return {...state,playing:false};
    case "restart": return {...state,index:0,playing:false};
    case "previous": return {...state,index:Math.max(0,state.index-1),playing:false};
    case "next": return {...state,index:Math.min(last,state.index+1),playing:false};
    case "seek": return {...state,index:Math.max(0,Math.min(last,Math.round(action.index))),playing:false};
    case "tick": { if(!state.playing)return state; const index=Math.min(last,state.index+1); return {...state,index,playing:index<last}; }
  }
}
