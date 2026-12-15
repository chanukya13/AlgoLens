"use client";
import { createContext,useContext,useEffect,useRef,useState } from "react";
import type { ModelId } from "@/lib/algorithms/topics";
import { recordSolve,toggleLesson,appendEvents,emptyData,LearningRepository, STORAGE_KEY, type LearningData } from "@/lib/learning/repository";
import type { LearningEvent } from "@/lib/learning/models";
const Context=createContext<{data:LearningData;ready:boolean;persistent:boolean;solve:(id:ModelId)=>void;toggle:(id:ModelId)=>void;record:(events:readonly LearningEvent[])=>void;reset:()=>void}>({data:emptyData(),ready:false,persistent:true,solve:()=>{},toggle:()=>{},record:()=>{},reset:()=>{}});
export const useProgress=()=>useContext(Context);
export function ProgressProvider({children,profile="guest"}:{children:React.ReactNode;profile?:string}){
  const [data,setData]=useState(emptyData),[ready,setReady]=useState(false),[persistent,setPersistent]=useState(true);
  const current=useRef<LearningData>(emptyData());
  const repo=useRef<LearningRepository|null>(null);
  useEffect(()=>{
    const key=profile==="guest"?STORAGE_KEY:STORAGE_KEY+":profile:"+profile;
    try{repo.current=new LearningRepository(window.localStorage,key);current.current=repo.current.load();setData(current.current);}catch{setPersistent(false);}
    setReady(true);
    function sync(event:StorageEvent){if(event.key!==key&&event.key!==null)return;try{if(repo.current){current.current=repo.current.load();setData(current.current);}}catch{setPersistent(false);}}
    window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);
  },[profile]);
  function update(change:(data:LearningData)=>LearningData){
    try{if(repo.current&&persistent)current.current=repo.current.load();}catch{setPersistent(false);}
    current.current=change(current.current);setData(current.current);
    try{if(!repo.current)throw new Error();repo.current.save(current.current);}catch{setPersistent(false);}
  }
  function record(events:readonly LearningEvent[]){update(data=>appendEvents(data,events));}
  function solve(id:ModelId){update(data=>recordSolve(data,id));}
  function toggle(id:ModelId){update(data=>toggleLesson(data,id));}
  function reset(){current.current=emptyData();setData(current.current);try{repo.current?.reset();}catch{setPersistent(false);}}
  return <Context.Provider value={{data,ready,persistent,solve,record,toggle,reset}}>{children}</Context.Provider>;
}
