"use client";
import { createContext,useContext,useEffect,useRef,useState } from "react";
import { isAuthConfigured } from "@/lib/auth/config";
import type { AuthService,Identity } from "@/lib/auth/firebase-service";
type AuthContext={configured:boolean;ready:boolean;identity:Identity|null;error:string;signup:(email:string,password:string)=>Promise<Identity|null>;signin:(email:string,password:string)=>Promise<Identity|null>;sendReset:(email:string)=>Promise<void>;logout:()=>Promise<void>};
const unavailable=async()=>{throw new Error("Account authentication is not configured.");};
const Ctx=createContext<AuthContext>({configured:false,ready:false,identity:null,error:"",signup:unavailable,signin:unavailable,sendReset:unavailable,logout:unavailable});
export const useAuth=()=>useContext(Ctx);
export function AuthProvider({children}:{children:React.ReactNode}){
 const configured=isAuthConfigured();
 const [identity,setIdentity]=useState<Identity|null>(null),[ready,setReady]=useState(!configured),[error,setError]=useState("");
 const service=useRef<AuthService|null>(null);
 useEffect(()=>{
  if(!configured)return;
  let active=true;let cleanup:(()=>void)|undefined;
  import("@/lib/auth/firebase-service").then(m=>{
   if(!active)return;
   service.current=m.createAuthService();
   cleanup=service.current.subscribe(u=>{if(active){setIdentity(u);setReady(true);}},()=>{if(active){setError("Unable to restore your session. Check your connection and reload this page.");setReady(true);}});
  }).catch(()=>{if(active){setError("Unable to start sign-in. Check your connection and reload this page.");setReady(true);}});
  return()=>{active=false;cleanup?.();service.current=null;};
 },[configured]);
 function requireService(){if(!service.current)throw new Error("Sign-in is unavailable. Reload this page to reconnect.");return service.current;}
 const value:AuthContext={configured,ready,identity,error,
  async signup(e,p){return requireService().signup(e,p);},
  async signin(e,p){return requireService().signin(e,p);},
  async sendReset(e){await requireService().reset(e);},
  async logout(){await requireService().logout();}
 };
 return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
