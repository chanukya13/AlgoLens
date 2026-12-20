# UntilBase | Why did binary search get stuck?

**Students predict the next step of an algorithm, see where a bug changes the result and test their own fix in code.**

[Try UntilBase](https://algolens-dsa-lab.majorcoil32.chatgpt.site/) · [Visual walkthrough without sign-in](AlgoLens-Walkthrough.pdf) · [Source code](https://github.com/chanukya13/AlgoLens)

## Inspiration

A student in my college can memorize the binary search loop and still struggle to explain why it ends. I wanted to make that reasoning visible, especially for beginners who study on a phone.

## What it does

Search for 3 in `[1, 3]`. The midpoint is index 0, so the first comparison rules out 1. Should the lower bound become `mid` or `mid + 1`?

In What-If Lab, the student compares both choices. At step 7 the lower bounds differ. One version finds 3 at index 1. The other repeats the same interval. The debugger stops the loop and can find an even smaller failing example, `[-1]` with target 0. The student can now explain the rule behind the fix. Each unsuccessful comparison must shrink the remaining interval.

Students can follow 80 problems across 16 topics and compare 173 approaches. Prediction mode asks for a decision before revealing the next step. In Practice, students write solutions in Java, C++, Python or JavaScript and check them against examples, custom inputs and the full test set. A separate Playground runs complete console programs.

## How it works

The diagram, highlighted source line, variables and explanation all read from one recorded state. Rewinding restores that state exactly. Guided debugging compares known algorithm variants. Student-written programs run separately in browser workers using WebAssembly and receive test feedback. The app uses deterministic tracing and grading.

## What testing changed

On a phone, students had to scroll away from the source code to see the moving list and its explanation. The focused player now keeps them together. Switching layouts during a recursive count at step 21 of 37 preserved the same node, depth and source line.

A separate Java test showed why examples alone can be misleading. A binary search using `low < high` with inclusive bounds passed both visible examples but only 10 of 13 submission cases. It skipped the only element in `[7]` when looking for 7. Changing the guard to `low <= high` passed all 13.

The release passed 244 automated tests. The practice checks ran 890 cases in each of four languages, totaling 3,560 case executions.

## What comes next

In a classroom pilot, ask students to explain the bug and then predict the result on a fresh input a week later. That would test whether students can apply the idea independently.

## Tools and credits

Next.js, React, TypeScript, Tailwind CSS, shadcn-style components, Radix UI, Lucide, Monaco Editor, Firebase Authentication, LiveCodes Java Wasm, Runno, Geist and JetBrains Mono. LeetCode study plans informed the selection of problems. UntilBase uses original examples and explanations. OpenAI tools assisted with coding, testing, writing and the data structure illustration.
