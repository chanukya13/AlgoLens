"use client";
import { createContext,useContext,useEffect,useRef,useState,useCallback } from "react";
import type { AlgorithmId } from "@/lib/algorithms/types";
import { languages,type Language } from "@/lib/algorithms/languages";
import { decodePreferences,defaultPreferences,PREFERENCES_KEY } from "@/lib/preferences";
type Prefs=typeof defaultPreferences;
const Ctx=createContext<{algorithm:AlgorithmId;language:Language;ready:boolean;setAlgorithm:(id:AlgorithmId)=>void;setLanguage:(id:Language)=>void}>({...defaultPreferences,ready:false,setAlgorithm:()=>{},setLanguage:()=>{}});
export const useWorkspacePreferences=()=>useContext(Ctx);
export function WorkspacePreferencesProvider({children}:{children:React.ReactNode}){
 const [preferences,setPreferences]=useState<Prefs>(defaultPreferences),[ready,setReady]=useState(false);
 const values=useRef<Prefs>(defaultPreferences);
 useEffect(()=>{try{values.current=decodePreferences(localStorage.getItem(PREFERENCES_KEY));setPreferences(values.current);}catch{}setReady(true);},[]);
 const update=useCallback((patch:Partial<Prefs>)=>{values.current={...values.current,...patch};setPreferences(values.current);try{localStorage.setItem(PREFERENCES_KEY,JSON.stringify(values.current));}catch{}},[]);
 const setAlgorithm=useCallback((algorithm:AlgorithmId)=>update({algorithm}),[update]);
 const setLanguage=useCallback((language:Language)=>update({language}),[update]);
 return <Ctx.Provider value={{...preferences,ready,setAlgorithm,setLanguage}}>{children}</Ctx.Provider>;
}
export function LanguageSelector({compact=false}:{compact?:boolean}){
 const {language,setLanguage}=useWorkspacePreferences();
 return <label className={compact?"language-compact":"field-block"}><span className={compact?"sr-only":"field-label"}>Programming language</span><select aria-label="Programming language" className={compact?"language-select":"learn-input"} value={language} onChange={e=>setLanguage(e.target.value as Language)}>{languages.map(l=><option value={l.id} key={l.id}>{l.label}</option>)}</select></label>;
}
