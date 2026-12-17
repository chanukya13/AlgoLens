import {test,expect} from "./session";

test("the highlighted prime check follows each branch, including the final failed guard", async({page})=>{
  await page.goto("/algorithms/is-prime/");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  const line=page.locator(".work-line");
  const formula=page.locator(".flow-formula");
  const taken=page.locator(".flow-route[data-taken=true]");
  const next=()=>click("Next step");
  await click("Expand player");
  await page.getByRole("combobox",{name:"Programming language"}).selectOption("java");
  await next();
  await next();
  await expect(line).toHaveText("Line 6");
  await expect(formula).toContainText("2 × 2 ≤ 29");
  await expect(formula).toContainText("4 ≤ 29");
  await expect(taken).toContainText("True");
  await expect(taken).toContainText("Test the divisor");
  await page.getByRole("combobox",{name:"Programming language"}).selectOption("python");
  await expect(line).toHaveText("Line 5");
  await next();
  await expect(line).toHaveText("Line 6");
  await expect(formula).toContainText("29 % 2 = 1");
  await expect(formula).toContainText("1 == 0");
  await expect(taken).toContainText("False");
  await expect(taken).toContainText("Add 1 to d");
  await next();
  await expect(formula).toContainText("d = 2 + 1");
  await expect(page.locator(".flow-next")).toHaveText("Back to while");
  await next();
  await expect(formula).toContainText("3 × 3 ≤ 29");
  const timeline=page.getByRole("slider",{name:"Execution step"});
  await timeline.press("End");
  await expect(formula).toContainText("return True");
  await expect(formula).toContainText("29 is prime");
  await expect(page.locator(".flow-history strong")).toHaveText(["1","2","1","4"]);
  await click("Previous step");
  await expect(formula).toContainText("36 ≤ 29");
  await expect(taken).toContainText("Return True");
  await timeline.press("Home");
  await expect(page.locator(".flow-history")).toHaveCount(0);
  await click("Exit focus view");
  await click("Perfect square");
  await timeline.press("End");
  await click("Previous step");
  await expect(formula).toContainText("49 % 7 = 0");
  await expect(taken).toContainText("Return False");
  await click("Previous step");
  await expect(formula).toContainText("7 × 7 ≤ 49");
  await expect(taken).toContainText("True");
});

test("types on playback, reveals the whole step on pause or seek, and respects reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/algorithms/is-prime/");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await click("Expand player");
  const writing=()=>page.locator(".flow-type").first().evaluate(el=>getComputedStyle(el).animationName);
  await click("Play");
  await expect.poll(writing).toBe("write-letters");
  await click("Pause");
  await expect.poll(writing).toBe("none");
  await click("Next step");
  await expect.poll(writing).toBe("write-letters");
  await page.getByRole("slider",{name:"Execution step"}).press("ArrowRight");
  await expect.poll(writing).toBe("none");
  await page.emulateMedia({reducedMotion:"reduce"});
  await click("Next step");
  await expect.poll(writing).toBe("none");
  await expect(page.locator(".flow-formula")).toContainText("29 % 2 = 1");
});

test("the phone keeps code, calculation, selected path and next array write visible together",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/algorithms/is-prime/");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await click("Expand player");
  const slider=page.getByRole("slider",{name:"Execution step"});
  for(let i=0;i<3;i++)await slider.press("ArrowRight");
  for(const [width,height] of [[320,568],[360,640],[390,844],[812,375]]){
    await page.setViewportSize({width,height});
    for(const selector of [".code-panel",".flow-formula",".flow-route[data-taken=true] .flow-target",".reasoning"]){
      await expect(page.locator(".trace-studio "+selector)).toBeInViewport({ratio:0.99});
    }
    await expect(page.locator(".execution-line,.fallback-active").first()).toBeInViewport();
  }
  await page.setViewportSize({width:320,height:568});
  await page.goto("/algorithms/range-sums/");
  await click("Expand player");
  await click("Code first");
  for(let i=0;i<5;i++)await slider.press("ArrowRight");
  const out=page.getByRole("group",{name:"out array, 3 slots"});
  await expect(out.locator("[data-pending=true]")).toHaveCount(3);
  await click("Next step");
  await expect(out.locator("[data-write=true] .work-cell")).toHaveText("2");
  await expect(out.locator("[data-write=true] .work-cell")).toBeInViewport({ratio:.99});
  await expect(out.locator("[data-pending=true]")).toHaveCount(2);
  await expect(page.locator(".flow-formula")).toContainText("out[0] = 2");
  await click("Previous step");
  await expect(out.locator("[data-pending=true]")).toHaveCount(3);
});
