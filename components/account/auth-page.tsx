"use client";
import { BRAND_NAME, TAGLINE } from "@/lib/brand";
import {useEffect, useRef, useState, type ReactNode} from "react";
import Link from "next/link";
import Image from "next/image";
import {Brand} from "@/components/ui/tools";
import {Mail, UserRound, Lock, Eye, EyeOff, CheckCircle2, Circle, AlertCircle, LogOut, Info} from "lucide-react";
import {orderedModels,topics} from "@/lib/algorithms/topics";
import {Button} from "@/components/ui/button";
import {useAuth} from "./auth-provider";
import {signInLink, safeDestination} from "@/lib/auth/access";
import {evaluatePassword, signupErrors, validGmail, normalizeGmail} from "@/lib/auth/validation";

function readableError(e:unknown){
 const code=e&&typeof e==="object"&&"code" in e?String(e.code):"";
 if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(code))return "Check your Gmail address and "+BRAND_NAME+" password, then try again.";
 if(code==="auth/email-already-in-use")return "Unable to create this account. Try signing in or resetting your password.";
 if(code==="auth/too-many-requests")return "Too many requests. Please wait before trying again.";
 if(code==="auth/network-request-failed")return "Couldn’t reach the sign-in service. Check your connection and try again.";
 if(code==="auth/weak-password"||code==="auth/password-does-not-meet-requirements")return "Choose a password that meets the account requirements.";
 if(code==="auth/operation-not-allowed"||code==="auth/configuration-not-found")return "Email and password sign-in is unavailable. The site owner needs to check the Firebase provider settings.";
 if(code==="auth/unauthorized-domain"||code==="auth/unauthorized-continue-uri")return "Firebase hasn’t authorized this website. Please let the site owner know.";
 if(code==="auth/user-disabled")return "This account is disabled. Contact the site owner.";
 if(code)return "Couldn’t complete your request. Try again in a moment.";
 return e instanceof Error?e.message:"Something went wrong. Please try again.";
}

type Mode="login"|"signup"|"account";
type Props={mode:Mode;destination?:string};
export function AuthPage({mode,destination="/"}:Props){
 const auth=useAuth(),signUp=mode==="signup",identity=auth.identity;
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [show,setShow]=useState(false);
 const [busy,setBusy]=useState(false);
 const [touched,setTouched]=useState(false);
 const [emailTouched,setEmailTouched]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [target,setTarget]=useState(destination);
 const flight=useRef(false);
 const emailRef=useRef<HTMLInputElement>(null);
 const passRef=useRef<HTMLInputElement>(null);
 const rules=evaluatePassword(password);
 const errors=signUp?signupErrors(email,password):{
   email:validGmail(email)?undefined:"Enter a valid @gmail.com address.",
   password:password?undefined:"Enter your password."
 };
 const emailError=(emailTouched||touched)&&errors.email;
 const passwordError=touched&&errors.password;
 const disabled=busy||!auth.configured||!auth.ready||!!auth.error;

 useEffect(()=>{
   const query=new URLSearchParams(window.location.search);
   setTarget(destination!=="/"?destination:safeDestination(query.get("next")));
 },[destination]);

 async function action(task:()=>Promise<void>){
   if(flight.current)return;
   flight.current=true;
   setBusy(true);
   setError("");
   setNotice("");
   try{await task();}
   catch(e){setError(readableError(e));}
   finally{flight.current=false;setBusy(false);}
 }
 async function submit(){
   if(disabled)return;
   setTouched(true);
   if(errors.email)return emailRef.current?.focus();
   if(errors.password)return passRef.current?.focus();
   await action(async()=>{
     if(signUp)await auth.signup(normalizeGmail(email),password);
     else await auth.signin(normalizeGmail(email),password);
     setPassword("");setShow(false);setTouched(false);
   });
 }
 function resetPassword(){
   if(!validGmail(email)){
     setEmailTouched(true);
     emailRef.current?.focus();
     setError("Enter your Gmail address to request a password reset.");
     return;
   }
   void action(async()=>{
     await auth.sendReset(normalizeGmail(email));
     setNotice("If this account exists, check your inbox and spam folder for reset instructions.");
   });
 }
 function logout(){
   void action(async()=>{
     setPassword("");setEmail("");setShow(false);
     setTouched(false);setEmailTouched(false);
     await auth.logout();
   });
 }
 const message=error||auth.error;
 const feedback=message?<div className="learning-feedback feedback-wrong" role="alert"><AlertCircle size={18}/><span>{message}</span></div>:
  notice?<div className="learning-feedback feedback-neutral" role="status"><Info size={18}/><span>{notice}</span></div>:null;
 return <div className="account-page">
   <section className="account-form-panel" aria-label={BRAND_NAME+" account"}>
    {identity&&validGmail(identity.email)?<>
      <h1>Your account</h1>
      <div className="account-identity"><UserRound size={24}/><div><strong>{identity.email}</strong><span>Signed in to {BRAND_NAME}</span></div></div>
      <p className="account-description">Your learning progress is saved in this browser.</p>
      {feedback}
      <div className="learn-actions">
       <Button asChild><Link href="/algorithms/">Continue learning</Link></Button>
       <Button variant="outline" disabled={busy} onClick={logout}><LogOut size={17}/> Sign out</Button>
      </div>
    </>:identity?<>
      <h1>Use a Gmail account</h1>
      <p className="account-description">This session uses an unsupported address. Sign out and use your Gmail address to continue.</p>
      {feedback}
      <Button variant="outline" disabled={busy} onClick={logout}>Sign out</Button>
    </>:<>
      <h1>{signUp?"Create your account.":"Sign in to "+BRAND_NAME}</h1>
      <p className="account-description">{signUp?"Enter your Gmail address and choose a new password for "+BRAND_NAME+". You can start learning right away.":"Use your Gmail address and "+BRAND_NAME+" password."}</p>
      {!auth.configured?<div className="learning-feedback feedback-neutral" role="status">Account access requires a Firebase connection. Contact the site owner.</div>:
       !auth.ready?<p role="status" className="learn-muted">Checking your session…</p>:null}
      <form className="account-form" onSubmit={e=>{e.preventDefault();void submit();}} noValidate>
       <div className="field-block">
        <label className="field-label" htmlFor="user-email">Gmail address</label>
        <div className="account-input-wrap"><Mail size={18}/><input ref={emailRef} className="learn-input" id="user-email" name="email" type="email" autoComplete="username" placeholder="you@gmail.com" autoCapitalize="none" spellCheck={false} value={email} onBlur={()=>setEmailTouched(true)} onChange={e=>{setEmail(e.target.value);setNotice("");setError("");}} required aria-invalid={!!emailError} aria-describedby={emailError?"email-error":undefined}/></div>
       </div>
       {emailError&&<p id="email-error" className="form-error">{emailError}</p>}
       <div className="field-block">
        <div className="password-label-row">
         <label htmlFor="account-password" className="field-label">Password</label>
         {!signUp&&<button className="forgot-action" type="button" disabled={disabled} onClick={resetPassword}>Forgot password?</button>}
        </div>
        <div className="account-input-wrap">
         <Lock size={17}/>
         <input ref={passRef} id="account-password" name="password" className="learn-input" type={show?"text":"password"} autoComplete={signUp?"new-password":"current-password"} placeholder={signUp?"Create a strong password":"Enter your password"} value={password} onChange={e=>{setPassword(e.target.value);setError("");}} maxLength={signUp?128:undefined} aria-invalid={!!passwordError} aria-describedby={signUp?"password-rules":passwordError?"password-error":undefined} required/>
         <button type="button" className="reveal-password" onClick={()=>setShow(v=>!v)} aria-label={show?"Hide password":"Show password"}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
        </div>
       </div>
       {signUp&&<div id="password-rules" className="password-rules">
        <strong>Password requirements</strong>
        {rules.map(r=><div key={r.id} className={r.met?"rule-met":"rule-pending"}>{r.met?<CheckCircle2 size={15}/>:<Circle size={14}/>}<span>{r.label}</span></div>)}
       </div>}
       {passwordError&&<p className="form-error" id="password-error">{passwordError}</p>}
       {feedback}
       <Button type="submit" size="lg" className="w-full" disabled={disabled}>{busy?"Please wait…":signUp?"Create account":"Sign in"}</Button>
      </form>
      <p className="account-switch">{signUp?"Already have an account?":"New to "+BRAND_NAME+"?"} <Link href={signInLink(signUp?"login":"signup",target)}>{signUp?"Sign in":"Create account"}</Link></p>
    </>}
   </section>
 </div>;
}

export function EntryFrame({children,themeButton}:{children:ReactNode;themeButton:ReactNode}){
 return <div className="entry-page">
   <header className="entry-header">
     <div className="brand"><Brand/></div>
     {themeButton}
   </header>
   <main className="entry-content" id="main-content">
     <aside className="entry-illustration">
       <div className="entry-art"><Image src="/dsa-hero.webp" priority width={1440} height={810} alt="A binary tree, stack and linked list made of teal glass"/></div>
       <h2>{TAGLINE[0]} <br/><span>{TAGLINE[1]}</span></h2>
       <p>Explore {orderedModels.length} problems across {topics.length} topics. Compare solutions and watch the code run one step at a time.</p>
     </aside>
     {children}
   </main>
 </div>;
}
