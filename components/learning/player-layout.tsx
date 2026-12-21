"use client";
import {useEffect,useState,useRef,type RefObject} from "react";
import {Columns2,Rows2,SquareCode,Expand,Minimize2} from "lucide-react";
export const layouts=[
 {id:"balanced",name:"Balanced",icon:Columns2,hint:"Give code and visualization equal room"},
 {id:"code",name:"Code first",icon:SquareCode,hint:"Give more room to the source code"},
 {id:"visual",name:"Visual first",icon:Rows2,hint:"Show the visualization first with more space"}
] as const;
export type Layout=typeof layouts[number]["id"];
const layoutKey="algolens-player-layout";
export function usePlayerLayout(){
 const [layout,setLayout]=useState<Layout>("balanced");
 const [expanded,setExpanded]=useState(false);
 const player=useRef<HTMLDivElement>(null);
 const button=useRef<HTMLButtonElement>(null);
 const paused=useRef<()=>void>(()=>{});
 useEffect(()=>{
  try{
   const stored=localStorage.getItem(layoutKey);
   const found=layouts.find(l=>l.id===stored);
   if(found)setLayout(found.id);
  }catch{}
 },[]);
 function choose(id:Layout){
  setLayout(id);
  try{localStorage.setItem(layoutKey,id);}catch{}
 }
 function focusPlayback(){
  if(window.matchMedia("(max-width: 1000px), (max-height: 640px)").matches)setExpanded(true);
  else if(!expanded)player.current?.scrollIntoView({block:"start",behavior:"instant"});
 }
 function close(){
  paused.current();
  setExpanded(false);
 }
 useEffect(()=>{
  const node=player.current;
  if(!expanded||!node)return;
  // Leave Monaco mounted so changing the layout never changes code or trace state.
  const previous=document.body.style.overflow;
  document.body.style.overflow="hidden";
  const hidden:HTMLElement[]=[];
  for(let cursor:HTMLElement|null=node;cursor&&cursor!==document.body;cursor=cursor.parentElement){
   for(const el of Array.from(cursor.parentElement?.children??[])){
    if(el instanceof HTMLElement&&el!==cursor&&!el.inert){hidden.push(el);el.inert=true;}
   }
  }
  button.current?.focus({preventScroll:true});
  function onKey(e:KeyboardEvent){
   if(e.key==="Escape"){e.preventDefault();paused.current();setExpanded(false);}
  }
  document.addEventListener("keydown",onKey);
  const restore=button.current;
  return ()=>{
   document.removeEventListener("keydown",onKey);
   document.body.style.overflow=previous;
   hidden.forEach(el=>{el.inert=false;});
   restore?.focus({preventScroll:true});
  };
 },[expanded]);
 return {layout,choose,expanded,player,button,focusPlayback,paused,
  toggle:()=>expanded?close():setExpanded(true)};
}
export function LayoutTools({layout,choose,expanded,button,toggle,title,children}:{
 children?:React.ReactNode;
 layout:Layout;choose:(layout:Layout)=>void;expanded:boolean;
 button:RefObject<HTMLButtonElement|null>;toggle:()=>void;title:string;
}){
 return <div className="layout-tools">
   <div className="player-identity">{title}</div>
   <div className="layout-choices" role="group" aria-label="Player layout">
    {layouts.map(({id,name,icon:Icon,hint})=><button type="button" title={hint} aria-label={name} aria-pressed={layout===id} key={id} onClick={()=>choose(id)}><Icon size={15}/>{name}</button>)}
   </div>
   {children}
   <button type="button" ref={button} className="player-expand" onClick={toggle} title={expanded?"Exit focus view":"Expand player"} aria-label={expanded?"Exit focus view":"Expand player"}>
     {expanded?<Minimize2 size={17}/>:<Expand size={17}/>}<span>{expanded?"Exit":"Expand"}</span>
   </button>
 </div>;
}
