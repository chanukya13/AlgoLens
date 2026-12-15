import test from "node:test";
import assert from "node:assert/strict";
import type {Identity} from "../lib/auth/firebase-service.ts";
import {randomUUID} from "node:crypto";
import {resolveAccess} from "../lib/auth/access.ts";

test("Firebase SDK grants immediate access without email confirmation, including on return",async t=>{
 // Never select the deployed app. This test uses only a demo project and
 // loopback emulator. Install the fixture transport before loading the SDK,
 // which captures fetch on its first import in Node.
 const email="fixture"+randomUUID().replaceAll("-","")+"@gmail.com";
 const fixturePassword="Test0!"+randomUUID();
 let mailAttempts=0;
 let resets=0;
 let unexpected="";
 const fixture={localId:"local-test",email};
 const response=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
 t.mock.method(globalThis,"fetch",async(input:URL|string|Request,init?:RequestInit)=>{
  const url=new URL(input instanceof Request?input.url:input.toString());
  assert.equal(url.origin,"http://127.0.0.1:9099");
  const name=url.pathname.split("/").at(-1);
  if(name==="passwordPolicy")return response({schemaVersion:1,customStrengthOptions:{minPasswordLength:12},enforcementState:"ENFORCE"});
  if(name==="accounts:signUp"||name==="accounts:signInWithPassword"){
    return response({...fixture,idToken:"local-fixture",refreshToken:"test-only",expiresIn:"3600"});
  }
  if(name==="accounts:lookup")return response({users:[{...fixture,emailVerified:false,providerUserInfo:[{providerId:"password",email}]}]});
  if(name==="accounts:sendOobCode"){
   const {requestType}=JSON.parse(String(init?.body));
   if(requestType==="PASSWORD_RESET")resets++;
   else mailAttempts++;
   return response({email});
  }
  if(name==="token")return response({access_token:"verified-local-fixture",refresh_token:"test-only",expires_in:"3600",token_type:"Bearer"});
  unexpected=String(name);
  return response({error:{message:"UNEXPECTED_TEST_REQUEST"}},400);
 });
 const {initializeApp,deleteApp}=await import("@firebase/app");
 const {getAuth,connectAuthEmulator}=await import("@firebase/auth");
 const {createAuthService}=await import("../lib/auth/firebase-service.ts");
 const app=initializeApp({apiKey:"demo-key",projectId:"demo-algolens",appId:"demo-app"},"isolated-fixture");
 const auth=getAuth(app);
 connectAuthEmulator(auth,"http://127.0.0.1:9099",{disableWarnings:true});
 assert.equal(auth.emulatorConfig?.host,"127.0.0.1");
 assert.equal(auth.app.options.projectId,"demo-algolens");
 const api=createAuthService(auth);
 let identity:Identity|null=null;
 const unsubscribe=api.subscribe(u=>{identity=u;},()=>assert.fail("Session observer failed"));
 t.after(async()=>{unsubscribe();await deleteApp(app);});
 const screen=()=>resolveAccess("/",{configured:true,ready:true,identity,error:""}).screen;
 await assert.rejects(api.signup("not-gmail@example.com",fixturePassword),/Gmail/);
 await assert.rejects(api.signup(email,"short"),/requirements/);
 const created=await api.signup(email,fixturePassword);
 assert.deepEqual(created,{uid:"local-test",email});
 assert.deepEqual(identity,created);
 assert.equal(mailAttempts,0);
 assert.equal(screen(),"workspace");
 await api.logout();
 assert.equal(screen(),"login");
 assert.equal(api.current(),null);
 await api.signin(email,fixturePassword);
 assert.equal(screen(),"workspace");
 await api.logout();
 await api.reset(email);
 assert.equal(mailAttempts,0);
 assert.equal(resets,1);
 assert.equal(unexpected,"");
});
