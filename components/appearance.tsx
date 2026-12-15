"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import {Moon,Sun} from "lucide-react";
import {colorModeKey,readColorMode,type ColorMode} from "@/lib/appearance";
import {hint,Tooltips} from "./ui/tools";

const Appearance=createContext<{mode:ColorMode;toggle:()=>void}>({mode:"dark",toggle:()=>{}});
export const useTheme=()=>useContext(Appearance).mode;

export function AppearanceProvider({children}:{children:ReactNode}){
  const [mode,changeMode]=useState<ColorMode>("dark");
  function toggle(){
    const next=mode==="dark"?"light":"dark";
    changeMode(next);
    try{localStorage.setItem(colorModeKey,next);}catch{/* Keep the session preference. */}
  }
  useEffect(()=>{
    changeMode(readColorMode());
  },[]);
  useEffect(()=>{
    document.documentElement.classList.toggle("dark",mode==="dark");
  },[mode]);
  return <Appearance.Provider value={{mode,toggle}}>{children}<Tooltips/></Appearance.Provider>;
}

export function AppearanceTools(){
  const {mode,toggle}=useContext(Appearance);
  return <button type="button" className="icon-action" onClick={toggle} {...hint(mode==="dark"?"Switch to light mode":"Switch to dark mode")}>
    {mode==="dark"?<Sun size={18}/>:<Moon size={18}/>}
  </button>;
}
