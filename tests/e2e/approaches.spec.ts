import {test,expect} from "./session";

test("compare approaches, keep the custom input and reset the execution only on method change",async({page})=>{
 await page.goto("/algorithms/list-length/");
 const input=page.getByLabel("Node values (head first)");
 await input.fill("7, 7, 3");
 await page.getByRole("button",{name:"Run trace"}).click();
 await page.getByRole("button",{name:"Compare all"}).click();
 await expect(page.locator("#cost-details article")).toHaveCount(3);
 await page.getByRole("combobox",{name:"Programming language"}).selectOption("java");
 await page.getByLabel("Speed",{exact:true}).selectOption("2");
 const slider=page.getByRole("slider",{name:"Execution step"});
 await slider.press("End");
 await page.getByRole("button",{name:/Recursive count/}).click();
 await expect(slider).toHaveValue("0");
 await expect(page.locator(".code-panel")).toContainText("countNodes");
 await expect(page.locator(".expected output")).toHaveText("3");
 await expect(page.getByLabel("Speed",{exact:true})).toHaveValue("2");
 await expect(input).toHaveValue("7, 7, 3");
 await slider.press("End");
 await expect(page.locator(".result-banner")).toContainText("3");
});

for(const [width,height] of [[320,568],[360,640],[390,810],[812,375]]){
 test("phone playback stays together at "+width+" × "+height,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto("/algorithms/list-length/");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await click("Play");
  await expect(page.getByRole("dialog")).toBeVisible();
  await click("Pause");
  await click("Restart");
  await click("Next step");
  const slider=page.getByRole("slider",{name:"Execution step"});
  for(const layout of ["Balanced","Code first","Visual first"]){
   await click(layout);
   await expect(slider).toHaveValue("1");
   await expect(page.locator(".explanation-body")).toContainText("Count node 0");
   for(const panel of [".code-panel",".visual-panel",".state-panel",".explanation-panel",".playback-panel"]){
    await expect(page.locator(".trace-studio "+panel)).toBeInViewport({ratio:0.99});
   }
   await expect(page.locator(".linked-node[data-hot=true]")).toBeInViewport();
   await expect(page.locator(".execution-line, .fallback-active").first()).toBeInViewport();
  }
  await click("Exit focus view");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button",{name:"Visual first"})).toHaveAttribute("aria-pressed","true");
 });
}
