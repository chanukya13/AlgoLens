import {test,expect} from "./session";
import type {Page} from "@playwright/test";
import {labCode} from "../../lib/learning/experiment";

async function fakeVoice(page:Page,hold=false){
  await page.addInitScript((hold:boolean)=>{
    class Utterance{
      text:string;
      constructor(value:string){this.text=value;}
    }
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:Utterance});
    Object.defineProperty(window,"speechSynthesis",{value:{
      speak(item:SpeechSynthesisUtterance){
        document.body.dataset.spoken=(document.body.dataset.spoken??"")+" "+item.text;
        if(!hold)setTimeout(()=>item.onend?.(new Event("end") as SpeechSynthesisEvent),10);
      },
      cancel(){document.body.dataset.cancels=String(1+Number(document.body.dataset.cancels??0));}
    }});
  },hold);
}

test("voice reads the active branch, then asks for a prediction and grades it without spoilers",async({page})=>{
  await fakeVoice(page);
  await page.goto("/algorithms/is-prime/");
  const voice=page.getByRole("button",{name:"Read aloud",exact:true});
  await expect(voice).toHaveAttribute("aria-pressed","false");
  await voice.click();
  const body=page.locator("body");
  await expect(body).toHaveAttribute("data-spoken",/29 is less than 2.*False.*Start at 2/);
  await page.getByRole("button",{name:"Next step"}).click();
  await page.getByRole("button",{name:"Next step"}).click();
  await expect(body).toHaveAttribute("data-spoken",/2 times 2 is less than or equal to 29.*True/);
  await voice.click();
  await expect(voice).toHaveAttribute("aria-pressed","false");
  await page.goto("/algorithms/binary-search/");
  await page.getByRole("switch",{name:"Prediction mode"}).check();
  await voice.click();
  await page.getByRole("button",{name:"Next step"}).click();
  await page.getByRole("button",{name:"Next step"}).click();
  await expect(body).toHaveAttribute("data-spoken",/What index will mid become/);
  await expect(body).not.toHaveAttribute("data-spoken",/answer is 3|mid equals 3/i);
  await page.getByLabel("Your answer (whole number)").fill("99");
  await page.getByRole("button",{name:"Submit prediction"}).click();
  await expect(body).toHaveAttribute("data-spoken",/Incorrect prediction.*answer is 3/);
  await page.getByRole("button",{name:"Continue execution"}).click();
  await page.getByRole("button",{name:"Skip question"}).click();
  await expect(body).toHaveAttribute("data-spoken",/Prediction skipped/);
});

test("speech holds the step until completion and cancels on pause or mute",async({page})=>{
  await fakeVoice(page,true);
  await page.goto("/algorithms/is-prime/");
  await page.getByLabel("Speed",{exact:true}).selectOption("3");
  const voice=page.getByRole("button",{name:"Read aloud"});
  await voice.click();
  await page.getByRole("button",{name:"Play",exact:true}).click();
  const timeline=page.getByLabel("Execution step",{exact:true});
  await page.waitForTimeout(1350);
  await expect(timeline).toHaveValue("0");
  const body=page.locator("body");
  const count=await body.getAttribute("data-cancels");
  await page.getByRole("button",{name:"Pause",exact:true}).click();
  await expect.poll(()=>body.getAttribute("data-cancels")).not.toEqual(count);
  await page.getByRole("button",{name:"Play",exact:true}).click();
  await voice.click();
  await expect(timeline).not.toHaveValue("0");
});

test("unsupported speech leaves playback usable",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
  await page.goto("/algorithms/digit-sum/");
  await page.getByRole("button",{name:"Read aloud"}).click();
  await expect(page.locator(".reader-message")).toContainText("Voice unavailable");
  await page.getByRole("button",{name:"Dismiss",exact:true}).click();
  await page.getByRole("button",{name:"Next step"}).click();
  await expect(page.getByLabel("Execution step",{exact:true})).toHaveValue("1");
});

async function openEditor(page:Page,mobile:boolean){
  await page.goto("/what-if/");
  await page.getByRole("combobox",{name:"Algorithm",exact:true}).selectOption("digit-sum");
  await page.getByRole("combobox",{name:"Programming language"}).selectOption("javascript");
  if(!mobile)await expect(page.locator(".monaco-diff-editor")).toBeVisible({timeout:30000});
  else await expect(page.locator(".plain-pane").first().locator("textarea")).toHaveAttribute("readonly","");
  const pane=page.locator(mobile?".plain-pane[data-side=modified] textarea":".monaco-diff-editor .modified textarea.inputarea").first();
  await expect(pane).toBeAttached();
  return async(text:string)=>{
    if(mobile)await pane.fill(text);
    else{
      await page.locator(".monaco-diff-editor .modified .view-lines").first().click({position:{x:30,y:10}});
      await page.keyboard.press("Control+a");
      // Paste a complete function. Simulated typing asks Monaco to
      // auto-indent and insert a second set of closing braces.
      await page.context().grantPermissions(["clipboard-write","clipboard-read"],{origin:"http://127.0.0.1:3000"});
      await page.evaluate(value=>navigator.clipboard.writeText(value),text);
      await page.keyboard.press("Control+v");
    }
  };
}

test("custom multi-line code runs, traces the new values, and clears stale results",async({page,isMobile})=>{
  const edit=await openEditor(page,isMobile);
  const source=labCode("digit-sum","javascript");
  const custom=source.replace("value = 0","value = 2").replace("value += digit","value += 2 * digit");
  await edit(custom);
  await expect(page.getByLabel("Starting code")).toHaveValue("custom");
  await expect(page.locator(".change-count")).toContainText("+2");
  await page.getByRole("textbox",{name:/^Original /}).fill("123");
  await expect(page.getByRole("textbox",{name:/^Modified /})).toHaveValue("123");
  await page.getByRole("button",{name:"Compare executions"}).click();
  const output=page.locator(".lab-output output");
  await expect(output.first()).toHaveText("6");
  await expect(output.last()).toHaveText("14",{timeout:35000});
  await page.getByRole("button",{name:"Trace my edits"}).click();
  const values=page.locator(".checkpoint-value");
  await expect(values.first()).toContainText("value → 0",{timeout:35000});
  await expect(values.last()).toContainText("value → 2");
  await page.getByRole("button",{name:"Next checkpoint"}).click();
  await expect(values.last()).toContainText("Condition → true");
  await page.getByRole("button",{name:"Restore original code"}).click();
  await expect(page.locator(".lab-output")).toHaveCount(0);
  await expect(page.locator(".change-count")).toContainText("Identical code");
  await page.getByLabel("Starting code").selectOption("custom");
  await expect(page.locator(".change-count")).toContainText("+2");
  await edit("function digitSum(n) { return n + ; }");
  await page.getByRole("button",{name:"Compare executions"}).click();
  await expect(page.locator(".custom-result [role=alert]")).toBeVisible({timeout:35000});
  await expect(page.locator(".comparison-grid")).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("a custom infinite loop can be stopped and switching languages keeps the edit",async({page,isMobile})=>{
  const edit=await openEditor(page,isMobile);
  await edit("function digitSum(n) { while (true) {} }");
  await page.getByRole("button",{name:"Compare executions"}).click();
  await page.getByRole("button",{name:"Stop",exact:true}).click();
  await expect(page.locator(".custom-result [role=alert]")).toContainText("Run stopped");
  await page.getByLabel("Programming language").selectOption("python");
  await expect(page.locator(".custom-result")).toHaveCount(0);
  await page.getByLabel("Programming language").selectOption("javascript");
  await expect(page.getByLabel("Starting code")).toHaveValue("custom");
  await page.getByRole("button",{name:"Restore original code"}).click();
  await page.getByRole("button",{name:"Compare executions"}).click();
  await expect(page.locator(".comparison-grid")).toBeVisible();
});
