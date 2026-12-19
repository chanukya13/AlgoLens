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

for (const path of ["what-if","debug"]){
  test(path+" shows the same prime calculation on both sides and plays the recorded decisions",async({page})=>{
    await page.goto("/"+path+"/");
    await page.getByRole("combobox",{name:"Algorithm",exact:true}).selectOption("is-prime");
    const debug=path==="debug";
    await page.getByRole("textbox",{name:debug?/^Test input /i:/^Original /i}).fill("49");
    if(!debug)await page.getByRole("textbox",{name:/^Modified /i}).fill("49");
    await page.getByRole("button",{name:debug?/Test this input/:/Compare executions/}).click();
    const diagrams=page.locator(".comparison-side .working-panel");
    await expect(diagrams).toHaveCount(2);
    await expect(diagrams.first().locator(".flow-formula")).toContainText("7 × 7 ≤ 49");
    await expect(diagrams.last().locator(".flow-formula")).toContainText("7 × 7 < 49");
    await expect(diagrams.first().locator("[data-taken=true]")).toContainText("True");
    await expect(diagrams.last().locator("[data-taken=true]")).toContainText("False");
    await page.getByRole("button",{name:"Restart comparison"}).click();
    await page.getByRole("button",{name:"Play comparison"}).click();
    await expect(page.getByRole("slider",{name:"Comparison step"})).not.toHaveValue("0",{timeout:9000});
    await page.getByRole("button",{name:"Pause comparison"}).click();
    await expect(page.locator(".comparison-grid")).toHaveAttribute("data-writing","false");
    await page.getByRole("button",{name:"Restart comparison"}).click();
    await page.getByRole("button",{name:"Next comparison step"}).click();
    await expect(diagrams.first().locator(".flow-formula")).toContainText("d = 2");
    await page.getByRole("button",{name:"Next comparison step"}).click();
    await expect(diagrams.first().locator(".flow-formula")).toContainText("2 × 2 ≤ 49");
    await expect(diagrams.last().locator(".flow-formula")).toContainText("2 × 2 < 49");
  });
}

test("number, string and list palindromes have a visible flow alongside the data",async({page})=>{
  const next=()=>page.getByRole("button",{name:"Next step",exact:true}).click();
  const panel=page.getByRole("region",{name:"Execution visualization"});
  for(const id of ["number-palindrome","string","list-palindrome"]){
    await page.goto("/algorithms/"+id+"/");
    await page.getByRole("button",{name:"Expand player",exact:true}).click();
    await expect(panel.locator(".flow-formula")).toBeInViewport();
    await expect(panel.locator(".flow-next")).toBeVisible();
    for(let i=0;i<(id==="list-palindrome"?5:2);i++)await next();
    await expect(panel.locator("[data-taken=true]")).toBeInViewport();
    if(id==="number-palindrome"){
      await expect(panel.locator(".flow-formula")).toContainText("1221 > 0");
      await next();
      await expect(panel.locator("[data-read=true] .work-cell")).toHaveText("1");
      await next();
      await expect(panel.locator("[data-write=true] .work-cell")).toHaveText("1");
    }else{
      await expect(panel.locator(".flow-formula")).toContainText(id==="string"?'"r" ≠ "r"':"1 ≠ 1");
      await expect(panel.locator("[data-taken=true]")).toContainText("False");
      await expect(panel.locator(id==="string"?".array-cell":".linked-node").first()).toBeInViewport();
    }
  }
});

test("stack and queue move one item into the output, and rewind restores it",async({page})=>{
  for(const kind of ["stack","queue"]){
    await page.goto("/algorithms/"+kind+"/");
    const panel=page.getByRole("region",{name:"Execution visualization"});
    const control=(name:string)=>page.getByRole("button",{name,exact:true}).click();
    await control("Expand player");
    const values=panel.getByRole("group",{name:kind+" contents"}).locator("b");
    await expect(values).toHaveCount(0);
    await control("Next step");
    await expect(values).toHaveCount(1);
    await expect(panel.locator("[data-enter=true]")).toBeInViewport();
    const bar=page.getByRole("slider",{name:"Execution step"});
    for(let i=0;i<3;i++)await bar.press("ArrowRight");
    const before=await values.allTextContents();
    expect(before.length).toBe(4);
    const removed=kind==="queue"?before[0]:before[3];
    await expect(panel.locator(".structure-output")).toHaveCount(0);
    await control("Next step");
    await expect(panel.locator(".structure-output")).toContainText("Empty");
    await control("Next step");
    await control("Next step");
    await expect(values).toHaveText(kind==="stack"?before.slice(0,-1):before.slice(1));
    await expect(panel.locator(".collection-left")).toContainText(removed);
    await expect(panel.locator(".structure-output [data-write=true] .work-cell")).toHaveText(removed);
    await expect(panel.locator(".structure-output [data-write=true] .work-cell")).toBeInViewport();
    await control("Previous step");
    await expect(values).toHaveText(before);
    await expect(panel.locator(".structure-output")).toContainText("Empty");
  }
});
