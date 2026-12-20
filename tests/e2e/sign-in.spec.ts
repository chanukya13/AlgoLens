import {test,expect} from "@playwright/test";
import {localAccount} from "./session";

test("signup form shows strict password rules and malformed Gmail feedback",async({page})=>{
 await page.goto("/signup/");
 await expect(page).toHaveTitle("Signup · UntilBase");
 await expect(page.locator(".entry-header .brand")).toHaveText("UntilBase");
 await expect(page.locator(".entry-header .brand img")).toHaveAttribute("src","/icon.svg");
 await expect(page.getByRole("heading",{name:"Create your account."})).toBeVisible();
 await page.getByLabel("Gmail address").fill("student@example.com");
 await page.getByLabel("Password",{exact:true}).fill("short");
 await expect(page.getByText("Enter a valid @gmail.com address.")).toBeVisible();
 await page.getByLabel("Password",{exact:true}).fill("DemoLearning9!");
 await expect(page.locator(".rule-met")).toHaveCount(5);
 await page.getByRole("button",{name:"Show password"}).click();
 await expect(page.getByLabel("Password",{exact:true})).toHaveAttribute("type","text");
 await expect(page.getByRole("link",{name:"Continue as guest"})).toHaveCount(0);
});

test("creating a new account opens the requested lesson without any email challenge",async({page})=>{
 const account=await localAccount(page);
 await page.goto("/algorithms/list-length/");
 await expect(page.getByRole("heading",{name:"Sign in to UntilBase"})).toBeVisible();
 await expect(page.getByRole("link",{name:"Create account"})).toHaveAttribute("href","/signup/?next=%2Falgorithms%2Flist-length%2F");
 await expect(page.locator(".app-shell")).toHaveCount(0);
 await page.getByRole("link",{name:"Create account"}).click();
 await account.enter(true);
 await expect(page.getByRole("heading",{name:"Count Linked List Nodes"})).toBeVisible();
 await page.reload();
 await expect(page.getByRole("heading",{name:"Count Linked List Nodes"})).toBeVisible();
 await page.getByRole("link",{name:"Account",exact:true}).click();
 await page.getByRole("button",{name:"Sign out"}).click();
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Sign in to UntilBase"})).toBeVisible();
 await expect(page.locator(".app-shell")).toHaveCount(0);
});
