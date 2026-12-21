"use client";
import {useEffect,useRef,useState} from "react";
import {Volume2,VolumeX} from "lucide-react";

type SpeechFrame={
  text:string;
  index:number;
  playing:boolean;
  duration:number;
  speed?:number;
  advance:()=>void;
};

// The same clock drives guided lessons, comparisons and manual stepping.
// Advancing waits for both the visual transition and the spoken explanation.
export function useReadAloud({text,index,playing,duration,speed=1,advance}:SpeechFrame){
  const [enabled,setEnabled]=useState(false);
  const [message,setMessage]=useState("");
  const advanceRef=useRef(advance);
  const last=useRef({text,index,playing:false});
  useEffect(()=>{advanceRef.current=advance;},[advance]);

  useEffect(()=>{
    const paused=last.current.playing&&!playing&&last.current.index===index&&last.current.text===text;
    last.current={text,index,playing};
    let active=true,finished=false;
    let timer:ReturnType<typeof setTimeout>|undefined,watchdog:ReturnType<typeof setTimeout>|undefined;
    let utterance:SpeechSynthesisUtterance|undefined;
    const start=performance.now();
    const schedule=()=>{
      if(!active||!playing)return;
      timer=setTimeout(()=>{if(active)advanceRef.current();},Math.max(enabled?200:0,duration-(performance.now()-start)));
    };
    if(!enabled||!text||paused){
      if(!paused)schedule();
      return ()=>{active=false;clearTimeout(timer);};
    }
    const failed=()=>{
      if(!active||finished)return;
      finished=true;
      setEnabled(false);
      setMessage("Voice unavailable. Check your device’s speech settings or try another browser.");
    };
    // Short utterances avoid long passages being cut off by mobile engines.
    const parts=text.split(/(?<=[.?!])\s+/).filter(Boolean);
    const rate=Math.min(1.6,Math.max(.75,speed));
    const speak=()=>{
      if(!active||finished)return;
      clearTimeout(watchdog);
      const phrase=parts.shift();
      if(!phrase){finished=true;schedule();return;}
      try{
        const voice=new SpeechSynthesisUtterance(phrase);
        utterance=voice;
        voice.lang="en-US";
        voice.rate=rate;
        voice.onend=()=>{if(utterance===voice)speak();};
        voice.onerror=()=>{if(utterance===voice)failed();};
        watchdog=setTimeout(failed,Math.max(10000,phrase.length*150/rate));
        window.speechSynthesis.speak(voice);
      }catch{failed();}
    };
    speak();
    return ()=>{
      active=false;
      clearTimeout(timer);
      clearTimeout(watchdog);
      if(utterance){
        utterance.onend=utterance.onerror=null;
        window.speechSynthesis?.cancel();
      }
    };
  },[enabled,text,index,playing,duration,speed]);

  function toggle(){
    setMessage("");
    setEnabled(value=>!value);
  }
  return {enabled,message,toggle,dismiss:()=>setMessage("")};
}

export function VoiceButton({voice}:{voice:ReturnType<typeof useReadAloud>}){
  return <div className="reader-control">
    <button type="button" aria-label="Read aloud" className="reader-button" aria-pressed={voice.enabled} onClick={voice.toggle}
      title={voice.enabled?"Turn off narration":"Read steps and feedback aloud"}>
      {voice.enabled?<Volume2 size={18}/>:<VolumeX size={18}/>}<span>Read aloud</span>
    </button>
    {voice.message&&<div className="reader-message" role="alert">{voice.message} <button type="button" onClick={()=>voice.dismiss()}>Dismiss</button></div>}
  </div>;
}
