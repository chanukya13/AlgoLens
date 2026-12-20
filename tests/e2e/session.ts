import {expect, test as base, type Page} from "@playwright/test";

// Only exercise the local dev build. The runner starts it with demo identifiers.
// The test never modifies a hosted account or handles a real password.
export async function localAccount(page: Page) {
  const email="student.fixture@gmail.com";
  const user={localId:"e2e-student",email,emailVerified:false,providerUserInfo:[{providerId:"password",email}]};
  const token={idToken:"local-test-only",refreshToken:"test-refresh",expiresIn:"3600"};
  await page.route(/^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//,async route=>{
    const url=new URL(route.request().url());
    if(url.searchParams.get("key")!=="demo-algolens-key")return route.abort();
    if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS"}});
    const respond=(json:unknown)=>route.fulfill({json,headers:{"Access-Control-Allow-Origin":"*"}});
    switch(url.pathname.split("/").pop()){
     case "accounts:lookup":return respond({users:[user]});
     case "passwordPolicy":return respond({schemaVersion:1,customStrengthOptions:{minPasswordLength:12},enforcementState:"ENFORCE"});
     case "accounts:signUp":
     case "accounts:signInWithPassword":return respond({...token,localId:user.localId,email});
     case "token":return respond({access_token:token.idToken,refresh_token:token.refreshToken,expires_in:3600});
     default:return route.abort();
    }
  });
  return {
    async enter(register=false){
     await expect(page.getByRole("heading",{name:register?"Create your account.":"Sign in to UntilBase"})).toBeVisible();
     if(new URL(page.url()).origin!=="http://127.0.0.1:3000")throw new Error("Tests require the isolated local server.");
     await page.getByLabel("Gmail address").fill(email);
     await page.getByLabel("Password",{exact:true}).fill("FixtureOnly5!");
     await page.getByRole("button",{name:register?"Create account":"Sign in",exact:true}).click();
    }
  };
}

export const test=base.extend({
 page:async({page},providePage)=>{
   const account=await localAccount(page);
   await page.goto("/");
   await account.enter();
   await expect(page.getByRole("link",{name:"Account",exact:true})).toBeVisible();
   await providePage(page);
 }
});
export {expect};
