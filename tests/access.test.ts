import {test} from "node:test";
import assert from "node:assert/strict";
import {resolveAccess, safeDestination, signInLink, signedInProfile} from "../lib/auth/access.ts";
import {topics} from "../lib/algorithms/topics.ts";
import {futureModules} from "../lib/future.ts";

const session={configured:true,ready:true,error:"",identity:null};
const pending={uid:"test-profile",email:"example@gmail.com",verified:false};
const verified={...pending,verified:true};
const destinations=["/","/account/","/algorithms/","/playground/","/problems/",...topics.flatMap(t=>t.models.flatMap(id=>["/algorithms/"+id+"/","/problems/"+id+"/"])),...futureModules.map(m=>"/"+m.id+"/")];

test("the home page, account, all lessons and labs require a Gmail login, regardless of verification status",()=>{
 for(const path of destinations){
  for(const identity of [null,{uid:"",email:pending.email},{...verified,email:"person@example.com"}]){
   assert.equal(resolveAccess(path,{...session,identity}).screen,"login",path);
  }
  for(const identity of [pending,verified])assert.deepEqual(resolveAccess(path,{...session,identity}),{screen:"workspace",profile:verified.uid});
 }
});

test("restoring, misconfigured and failed sessions never expose a workspace",()=>{
 const signedIn={...session,identity:verified};
 assert.equal(resolveAccess("/",{...signedIn,ready:false}).screen,"restoring");
 assert.equal(resolveAccess("/",{...signedIn,configured:false}).screen,"login");
 assert.equal(resolveAccess("/",{...signedIn,error:"offline"}).screen,"login");
 assert.equal(signedInProfile({...verified,uid:""}),null);
 assert.equal(signedInProfile({...verified,email:"user@gmail.com.invalid"}),null);
});

test("registration and sign-in are reachable, a new account unlocks the app, sign-out closes it",()=>{
 for(const route of ["/signup","/signup/","/login/","/login"]){
  assert.equal(resolveAccess(route,session).screen,route.includes("signup")?"signup":"login");
  for(const identity of [pending,verified])assert.equal(resolveAccess(route,{...session,identity}).screen,"returning");
 }
 const path="/algorithms/list-length/";
 assert.deepEqual([null,pending,verified,null].map(identity=>resolveAccess(path,{...session,identity}).screen),
  ["login","workspace","workspace","login"]);
});

test("return paths include local lessons and never external destinations, auth loops or invalid paths",()=>{
 for(const path of destinations){
  if(path==="/account/")continue;
  assert.equal(safeDestination(path),path);
  const link=new URL(signInLink("signup",path),"https://example.test/");
  assert.equal(safeDestination(link.searchParams.get("next")),path);
 }
 assert.equal(safeDestination("/algorithms/list-length"),"/algorithms/list-length/");
 for(const path of [null,"/login","/signup/","/account/","https://example.com","//example.com","/unknown","/algorithms/no-such-path/","/algorithms/../login/","/debug/?anything=1"]){
  assert.equal(safeDestination(path),"/");
 }
});
