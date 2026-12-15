"use client";
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent} from "react";
import {Check,LayoutPanelTop,RotateCcw} from "lucide-react";
import {ToolMenu} from "@/components/ui/tools";
import {clamp,defaults,dimensions,layoutKey,readSettings,titles,type Arrangement,type Range} from "@/lib/coding/layout";

type Pane="problem"|"editor"|"tests";
type Edge="first"|"second";
export function usePanes(){
  const [settings,setSettings]=useState(()=>{try{return readSettings(localStorage.getItem(layoutKey));}catch{return readSettings(null);}});
  const [focus,setFocus]=useState<Pane>();
  const [minimized,setMinimized]=useState(false);
  const [view,setView]=useState<"problem"|"code">("problem");
  const [node,attach]=useState<HTMLDivElement|null>(null);
  const [box,measure]=useState({width:0,height:0,gap:10});
  useEffect(()=>{
    if(!node)return;
    const observer=new ResizeObserver(()=>{
      const style=getComputedStyle(node);
      const gap=parseFloat(style.getPropertyValue("--divider"))||10;
      measure({width:node.clientWidth,height:node.clientHeight,gap});
    });
    observer.observe(node);
    return ()=>observer.disconnect();
  },[node]);
  useEffect(()=>{
    if(!focus)return;
    const reset=(e:KeyboardEvent)=>{if(e.key==="Escape")setFocus(undefined);};
    window.addEventListener("keydown",reset);
    return ()=>window.removeEventListener("keydown",reset);
  },[focus]);
  useEffect(()=>{
    if(!node)return;
    function save(){try{localStorage.setItem(layoutKey,JSON.stringify(settings));}catch{}}
    const id=setTimeout(save,100);
    window.addEventListener("pagehide",save);
    return ()=>{clearTimeout(id);window.removeEventListener("pagehide",save);};
  },[settings,node]);
  const narrow=box.width>0&&box.width<676;
  const mode=narrow?settings.small:settings.large;
  const gap=box.gap;
  const width=box.width-gap;
  const height=box.height-(mode==="stack"?2:1)*gap;
  const {first,second}=dimensions(mode,settings.sizes[mode],width,height);
  const collapsed=minimized&&mode!=="stack"&&!focus;
  const gridStyle={
    "--first":width*first.value/100+"px",
    "--second":collapsed?"calc(100% - var(--divider) - 45px)":height*second.value/100+"px",
    "--top":height*first.value/100+"px",
    "--middle":height*(second.value-first.value)/100+"px"
  } as CSSProperties;
  function update(edge:Edge,n:number){
    const bound=edge==="first"?first:second;
    const pair={first:first.value,second:second.value,[edge]:clamp(n,bound.min,bound.max)};
    setSettings(current=>({...current,sizes:{...current.sizes,[mode]:pair}}));
  }
  function reset(){
    setMinimized(false);setFocus(undefined);
    setSettings(s=>({...s,sizes:{...s.sizes,[mode]:defaults[mode]}}));
  }
  function choose(name:Arrangement){
    setFocus(undefined);setMinimized(false);
    if(name==="tabs"||name==="stack")setSettings(s=>({...s,small:name}));
    else setSettings(s=>({...s,large:name}));
  }
  function showCode(){
    setView("code");setFocus(undefined);setMinimized(false);
  }
  function maximize(pane:Pane){
    setMinimized(false);
    setFocus(current=>current===pane?undefined:pane);
    setView(pane==="problem"?"problem":"code");
  }
  const props={
    ref:attach,style:gridStyle,"data-layout":mode,"data-focus":focus,"data-view":view,"data-collapsed":collapsed
  };
  const choices:Arrangement[]=narrow?["tabs","stack"]:["split","reverse","bottom"];
  const dropdown=<ToolMenu name="Practice layout" kind="layout-picker" icon={LayoutPanelTop}>{close=><>
    {choices.map(name=><button key={name} type="button" aria-pressed={mode===name&&!focus} onClick={()=>{choose(name);close();}}>
      <span className="layout-picture" data-picture={name} aria-hidden="true"><i/><i/><i/></span>
      {titles[name]}{mode===name&&!focus&&<Check size={16}/>}
    </button>)}
    <button className="reset-panes" onClick={()=>{reset();close();}}><RotateCcw size={16}/>Reset panel sizes</button>
  </>}</ToolMenu>;
  const handles=focus?null:<>
    {mode!=="tabs"&&<Divider name={mode==="stack"?"Resize description height":"Resize problem and editor"} axis={mode==="stack"?"y":"x"} range={first} track={mode==="stack"?height:width} edge="first" update={update} reset={reset}/>}
    {!collapsed&&<Divider name="Resize tests" axis="y" range={second} track={height} edge="second" update={update} reset={reset}/>}
  </>;
  return {props,focus,mode,view,collapsed,handles,dropdown,showCode,maximize,
    showProblem:()=>{setView("problem");setFocus(undefined);},
    toggleTests:()=>{setFocus(undefined);setMinimized(!collapsed);}
  };
}
export type Panes=ReturnType<typeof usePanes>;

function Divider({axis,edge,range,name,track,update,reset}:{
  axis:"x"|"y";edge:Edge;range:Range;name:string;track:number;
  update:(edge:Edge,value:number)=>void;reset:()=>void
}){
  const start=useRef<{position:number;value:number;id:number}|null>(null);
  const pos=(event:PointerEvent)=>axis==="x"?event.clientX:event.clientY;
  return <div className={"panel-divider "+edge} role="separator" aria-orientation={axis==="x"?"vertical":"horizontal"}
    tabIndex={0} aria-valuemin={Math.round(range.min)} aria-valuemax={Math.round(range.max)}
    aria-valuenow={Math.round(range.value)} aria-label={name} title="Drag or use the arrow keys. Double-click to reset."
    onPointerDown={event=>{
      if(event.button!==0||!event.isPrimary)return;
      event.preventDefault();
      start.current={position:pos(event),value:range.value,id:event.pointerId};
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.active="true";
    }}
    onPointerMove={event=>{
      const origin=start.current;
      if(!origin||origin.id!==event.pointerId||track<=0)return;
      update(edge,origin.value+(pos(event)-origin.position)*100/track);
    }}
    onLostPointerCapture={event=>{start.current=null;delete event.currentTarget.dataset.active;}}
    onDoubleClick={reset}
    onKeyDown={event=>{
      const delta=event.shiftKey?10:2;
      const down=axis==="x"?"ArrowRight":"ArrowDown";
      const up=axis==="x"?"ArrowLeft":"ArrowUp";
      if(![down,up,"Home","End","Enter"].includes(event.key))return;
      event.preventDefault();
      if(event.key==="Enter")reset();
      else update(edge,event.key==="Home"?range.min:event.key==="End"?range.max:range.value+(event.key===down?delta:-delta));
    }}><i/></div>;
}
