import { getApp,getApps,initializeApp } from "@firebase/app";
import { getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,validatePassword,type User } from "@firebase/auth";
import { firebaseConfig,isAuthConfigured } from "./config.ts";
import { normalizeGmail,validGmail,validPassword } from "./validation.ts";
export interface Identity {uid:string;email:string}
export function identityOf(user:User|null):Identity|null {
 return user&&user.email?{uid:user.uid,email:user.email}:null;
}
function configuredAuth(){
 if(!isAuthConfigured())throw new Error("Authentication is not configured.");
 const name="algolens-auth";
 return getAuth(getApps().some(a=>a.name===name)?getApp(name):initializeApp(firebaseConfig,name));
}
export function createAuthService(auth=configuredAuth()){
 function current(){return identityOf(auth.currentUser);}
 return {
  subscribe(callback:(identity:Identity|null)=>void,onError:(e:unknown)=>void){return onAuthStateChanged(auth,user=>callback(identityOf(user)),onError);},
  async signup(email:string,password:string){
   if(!validGmail(email)||!validPassword(password))throw new Error("Enter a Gmail address and a password meeting all requirements.");
   const policy=await validatePassword(auth,password);
   if(!policy.isValid)throw new Error("This password does not meet the configured Firebase password policy.");
   const credential=await createUserWithEmailAndPassword(auth,normalizeGmail(email),password);
   return identityOf(credential.user);
  },
  async signin(email:string,password:string){
   if(!validGmail(email)||!password)throw new Error("Enter a valid Gmail address and password.");
   const credential=await signInWithEmailAndPassword(auth,normalizeGmail(email),password);
   // The fresh credential already carries the account returned by Firebase.
   return identityOf(credential.user);
  },
  async reset(email:string){if(!validGmail(email))throw new Error("Enter a valid Gmail address.");await sendPasswordResetEmail(auth,normalizeGmail(email));},
  async logout(){await signOut(auth);},
  current
 };
}
export type AuthService=ReturnType<typeof createAuthService>;
