"use client";
import { BRAND_NAME, TAGLINE } from "@/lib/brand";
import Link from "next/link";
import { usePathname,useRouter } from "next/navigation";
import { createContext,useContext,useEffect,useState } from "react";
import {CodeXml,SquareTerminal,LayoutGrid,LibraryBig,UserRound,FlaskConical,BrainCircuit,Target,Bug,PanelLeftClose,PanelLeftOpen,Layers,Menu,X} from "lucide-react";
import {Brand,hint} from "./ui/tools";
import {AppearanceProvider,AppearanceTools} from "./appearance";
import { cn } from "@/lib/utils";
import { WorkspacePreferencesProvider } from "@/components/workspace-preferences";
import { AuthProvider,useAuth } from "@/components/account/auth-provider";
import { AuthPage,EntryFrame } from "@/components/account/auth-page";
import { resolveAccess,safeDestination } from "@/lib/auth/access";
import { ProgressProvider } from "@/components/intelligence/progress-provider";
const Toolbar=createContext<HTMLDivElement|null>(null);
export const usePracticeToolbar=()=>useContext(Toolbar);
export const futureNavigation=[
  {name:"Debug",path:"/debug/",icon:Bug,description:"Counterexample-driven debugging for learner solutions."},
  {name:"What-If Lab",path:"/what-if/",icon:FlaskConical,description:"Experiment with algorithm logic and compare outcomes."},
  {name:"Challenges",path:"/practice/",icon:Target,description:"Algorithm selection and reasoning challenges."},
  {name:"Mastery",path:"/mastery/",icon:Layers,description:"Independent checks on algorithmic reasoning."},
  {name:"Progress",path:"/misconceptions/",icon:BrainCircuit,description:"A personal map of evidence-backed concept gaps."},
] as const;
const nav=[{name:"Overview",path:"/",icon:LayoutGrid},{name:"Learn",path:"/algorithms/",icon:LibraryBig},{name:"Practice",path:"/problems/",icon:CodeXml},{name:"Playground",path:"/playground/",icon:SquareTerminal}];
export function AppShell({children}:{children:React.ReactNode}) {
 return <AppearanceProvider><AuthProvider><WorkspacePreferencesProvider><Shell>{children}</Shell></WorkspacePreferencesProvider></AuthProvider></AppearanceProvider>;
}
function Shell({children}:{children:React.ReactNode}) {
  const auth=useAuth();
  const pathname=usePathname();
  const router=useRouter();
  const access=resolveAccess(pathname,auth);
  useEffect(()=>{
    if(access.screen==="returning"){
      const target=new URLSearchParams(window.location.search).get("next");
      router.replace(safeDestination(target));
    }
  },[access.screen,router]);
  const [open,setOpen]=useState(false);
  const [hidden,setHidden]=useState(false);
  const [toolbar,setToolbar]=useState<HTMLDivElement|null>(null);
  useEffect(()=>{try{setHidden(localStorage.getItem("algolens-sidebar")==="closed");}catch{}},[]);
  function toggleSidebar(){
    setHidden(!hidden);
    try{localStorage.setItem("algolens-sidebar",hidden?"open":"closed");}catch{}
  }
  useEffect(()=>setOpen(false),[pathname]);
  useEffect(()=>{if(!open)return;const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[open]);
  if(access.screen!=="workspace"){
    const waiting=access.screen==="restoring"||access.screen==="returning";
    return <EntryFrame themeButton={<AppearanceTools/>}>
        {waiting?<div className="account-page"><div className="account-form-panel entry-pending" role="status">
          <span className="release-dot"/>{access.screen==="restoring"?"Checking your session…":"Opening "+BRAND_NAME+"…"}
          <noscript>Please enable JavaScript to sign in.</noscript>
        </div></div>:<AuthPage key={access.screen} mode={access.screen} destination={access.destination}/>}
      </EntryFrame>;
  }
  const profile=access.profile;
  const match=(path:string)=>path==="/"?pathname==="/":pathname.startsWith(path)||pathname===path.slice(0,-1);
  const item=(n:(typeof nav)[number]|(typeof futureNavigation)[number])=><Link key={n.path} href={n.path} aria-current={match(n.path)?"page":undefined} className={cn("nav-item",match(n.path)&&"nav-active")}>
    <n.icon size={18} strokeWidth={1.7}/><span className="flex-1">{n.name}</span>
  </Link>;
  const question=/^\/problems\/[^/]+\/?$/.test(pathname);
  const practice=match("/problems/")||match("/practice/");
  const current=nav.find(n=>match(n.path))??futureNavigation.find(n=>match(n.path));
  return <div className={cn("app-shell",hidden&&"sidebar-closed",question&&"question-shell")}>
    <aside id="app-navigation" className={cn("sidebar",open&&"sidebar-open")} aria-label="Main navigation">
      <div className="nav-logo">
        <Link className="brand" href="/" aria-label={BRAND_NAME+" home"}><Brand/></Link>
        <button className="icon-action mobile-dismiss" {...hint("Close menu")} onClick={()=>setOpen(false)}><X size={19}/></button>
      </div>
      <nav className="sidebar-body">
        {nav.map(n=>item(n))}
        <div className="nav-label">Reasoning lab</div>{futureNavigation.map(n=>item(n))}
      </nav>
      <div className="sidebar-account">
        <Link className={cn("nav-item account-nav",match("/account/")&&"nav-active")} href="/account/" onClick={()=>setOpen(false)}>
          <span className="account-icon"><UserRound size={17}/></span> My Account
        </Link>
      </div>
    </aside>
    {open&&<button className="mobile-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
    <div className="app-main">
      <header className="topbar">
        <button className="icon-action sidebar-toggle" aria-controls="app-navigation" aria-expanded={!hidden} onClick={toggleSidebar} {...hint(hidden?"Open sidebar":"Close sidebar")}>
          {hidden?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}
        </button>
        <button className="icon-action nav-mobile-open" {...hint("Open navigation")} aria-expanded={open} aria-controls="app-navigation" onClick={()=>setOpen(!open)}><Menu size={20}/></button>
        {question?<div className="question-actions" ref={setToolbar}/>:<div className="route-label">
          <Link className="brand compact-brand" href="/" aria-label={BRAND_NAME+" home"}><Brand/></Link>
          <strong>{current?.name??"Account"}</strong>
        </div>}
        <div className="shell-tools">
          <AppearanceTools/>
          <Link className="icon-action account-icon" href="/account/" {...hint("Account")}><UserRound size={17}/></Link>
        </div>
      </header>
      <main id="main-content" className="main-content">
        <Toolbar.Provider value={toolbar}><ProgressProvider key={profile} profile={profile}>{children}</ProgressProvider></Toolbar.Provider>
      </main>
      {!practice&&!match("/playground/")&&<footer className="app-footer"><span>{BRAND_NAME} · Reasoning Studio</span><span>{TAGLINE.join(" ")}</span></footer>}
    </div>
  </div>;
}
