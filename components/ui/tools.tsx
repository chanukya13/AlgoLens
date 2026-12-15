"use client";
import {useState,useRef,useEffect,type ReactNode} from "react";
import type {LucideIcon} from "lucide-react";

// The same short name is available to keyboards, screen readers and pointers.
export const hint=(tip:string)=>({"aria-label":tip,"data-tip":tip});
export function Tooltips(){
  const [tip,setTip]=useState<{text:string;x:number;y:number;above:boolean}>();
  useEffect(()=>{
    let anchor:HTMLElement|null=null;
    function hide(){anchor=null;setTip(undefined);}
    function place(el:HTMLElement){
      const box=el.getBoundingClientRect(),above=box.bottom+51>window.innerHeight;
      anchor=el;
      setTip({text:el.dataset.tip!,x:Math.min(window.innerWidth-108,Math.max(108,box.left+box.width/2)),y:above?box.top-7:box.bottom+7,above});
    }
    function show(e:Event){
      const el=e.target instanceof Element?e.target.closest<HTMLElement>("[data-tip]"):null;
      if(!el?.dataset.tip||anchor===el)return;
      if(el.matches(".tool-pop button[aria-expanded=true]"))return;
      if(e.type==="focusin"&&!el.matches(":focus-visible"))return;
      place(el);
    }
    function resize(){
      if(!anchor)return;
      if(anchor.isConnected&&anchor.matches(":hover,:focus-visible"))place(anchor);
      else hide();
    }
    function scroll(e:Event){
      if(anchor&&e.target instanceof Node&&e.target.contains(anchor))hide();
    }
    function leave(e:Event){
      const to=(e as MouseEvent).relatedTarget;
      if(anchor&&(!(to instanceof Node)||!anchor.contains(to)))hide();
    }
    function hover(e:PointerEvent){if(e.pointerType!=="touch")show(e);}
    document.addEventListener("pointerover",hover);
    document.addEventListener("pointerout",leave);
    document.addEventListener("focusin",show);
    document.addEventListener("focusout",leave);
    document.addEventListener("pointerdown",hide);
    document.addEventListener("keydown",hide);
    window.addEventListener("resize",resize);
    document.addEventListener("scroll",scroll,true);
    return ()=>{
      document.removeEventListener("pointerover",hover);
      document.removeEventListener("pointerout",leave);
      document.removeEventListener("focusin",show);
      document.removeEventListener("focusout",leave);
      document.removeEventListener("pointerdown",hide);
      document.removeEventListener("keydown",hide);
      window.removeEventListener("resize",resize);
      document.removeEventListener("scroll",scroll,true);
    };
  },[]);
  return tip?<span aria-hidden="true" className="action-tip" style={{left:tip.x,top:tip.y,transform:tip.above?"translate(-50%,-100%)":"translateX(-50%)"}}>{tip.text}</span>:null;
}

export function ToolMenu({name,icon:Icon,children,kind}:{name:string;icon:LucideIcon;children:(close:()=>void)=>ReactNode;kind:string}){
  const [open,setOpen]=useState(false);
  const ref=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  function close(){setOpen(false);trigger.current?.focus({preventScroll:true});}
  useEffect(()=>{
    if(!open)return;
    const outside=(e:Event)=>{if(e.target instanceof Node&&!ref.current?.contains(e.target))setOpen(false);};
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")close();};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",key);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",key);
    };
  },[open]);
  return <div className={"tool-pop "+kind} ref={ref}>
    <button type="button" className="icon-action" ref={trigger} {...hint(name)} aria-expanded={open} onClick={()=>setOpen(!open)}><Icon size={18}/></button>
    {open&&<div className="tool-options" role="group" aria-label={name}><strong>{name}</strong>{children(close)}</div>}
  </div>;
}
export function Brand(){
  return <><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" className="lens-sign">
    <rect width="36" height="36" rx="10" fill="currentColor"/>
    <g stroke="var(--mark)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 25 18 9 27 25M12 20h12" fill="none"/>
      <g fill="var(--mark)"><circle cx="18" cy="9.5" r="2.5"/><circle cx="9" cy="25" r="2.5"/><circle cx="27" cy="25" r="2.5"/></g>
    </g>
  </svg><span className="lens-name">Algo<span>Lens</span></span></>;
}
