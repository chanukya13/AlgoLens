# AlgoLens

**See the logic. Understand the why.**

AlgoLens helps students learn data structures and algorithms by predicting the next step, watching variables change and finding inputs that expose bugs. Students can then write and test their own solutions in **Java, Python, C++ and JavaScript**.

[Open AlgoLens](https://algolens-dsa-lab.majorcoil32.chatgpt.site/) · [View the four-page walkthrough](docs/AlgoLens-Walkthrough.pdf) · [Try Binary Search](https://algolens-dsa-lab.majorcoil32.chatgpt.site/algorithms/binary-search/)

The live app requires a Gmail address and a separate AlgoLens password. You can read the walkthrough without an AlgoLens account.

## Can one line keep a search running forever?

Search for `3` in `[1, 3]`. The first midpoint is index `0`. Its value is `1`, so the target must be to the right. What should happen to the lower bound?

| Update | Next search interval | What happens |
| --- | --- | --- |
| `low = mid + 1` | Indices 1 through 1 | The next comparison finds 3 at index 1. |
| `low = mid` | Indices 0 through 1 | The search repeats the same interval. |

Try it in [What-If Lab](https://algolens-dsa-lab.majorcoil32.chatgpt.site/what-if/). Select **Binary Search**, choose **Keep midpoint (low = mid)** and load the example. Compare the executions and jump to the first difference at step 7. Then open [Debug](https://algolens-dsa-lab.majorcoil32.chatgpt.site/debug/) and select **Find counterexample** for the same change. Even one element can expose the bug.

The lesson is simple. Every unsuccessful comparison must shrink the remaining search interval.

## What students can do

| Area | Learning activity |
| --- | --- |
| [Learn](https://algolens-dsa-lab.majorcoil32.chatgpt.site/algorithms/) | Explore 80 problems across 16 topics and compare 173 approaches. Follow the highlighted line, diagram, variables and explanation as one step. |
| Prediction mode | Commit to the next pointer, decision or sum before seeing the answer. Rewind to check the reasoning. |
| Debug and What-If Lab | Compare a reference algorithm with a supported change. Investigate the first difference and look for a small failing input. |
| [Practice](https://algolens-dsa-lab.majorcoil32.chatgpt.site/problems/) | Complete a starter method, run examples or custom cases, and submit against the full problem test set. |
| [Playground](https://algolens-dsa-lab.majorcoil32.chatgpt.site/playground/) | Run a complete console program with standard input and inspect output or errors. |
| Challenges, Mastery and Progress | Justify an approach, answer questions without hints and revisit concepts behind repeated mistakes. |

## What testing changed

On a phone, scrolling from the code to the diagram made students lose their place. The focused player keeps the highlighted line, state and explanation together. Students can change layouts without losing the current step. Practice also supports resizable panels and tabbed or stacked views on small screens.

A Java binary search with inclusive bounds passed both visible examples but only **10 of 13** submission tests. It used `low < high` and skipped the last candidate. Searching for `7` in `[7]` exposed the mistake. Changing the guard to `low <= high` passed all 13 tests.

## Run locally

Use Node.js 22.13 or newer, npm and a modern browser with WebAssembly support.

1. Run `npm ci` from the project root.
2. Enable Email/Password sign-in for your Firebase project. Copy [the example settings](.env.example) to `.env.local` and fill in all four public Firebase web values. See the [setup guide](docs/DEPLOYMENT.md) for the password policy and domain settings.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

A local build without Firebase settings keeps the sign-in gate closed. You can run the automated tests without a live account.

## Verify the build

| Command | Purpose |
| --- | --- |
| `npm test` | Check algorithm outputs, trace consistency, playback, grading and account flows. |
| `npm run typecheck` | Check the TypeScript project. |
| `npm run verify:practice` | Run reference solutions for all 80 exercises in each of the four language runtimes. |
| `npm run build` | Create the static site in `out/`. |
| `npm start` | Serve the production build locally. |

In the reviewed release, **244 automated tests passed**. The practice verification also passed 890 cases in each language, for 3,560 case executions.

## How it works

- **Interface** uses Next.js App Router, TypeScript, Tailwind CSS, shadcn-style components, Lucide and Monaco Editor.
- **Lesson playback** uses immutable TypeScript snapshots. The code highlight, visualization and explanation all read from the same step. Rewinding restores that exact state.
- **Code execution** runs student programs in browser workers using WebAssembly. Practice checks returned values. Playground displays console output. First use downloads the selected runtime.
- **Feedback** uses trace-derived questions and explicit scoring rules. Debug covers 83 predefined changes. Arbitrary student programs receive execution results and test feedback without a generated line-by-line trace.
- **Accounts** use Firebase Authentication. Drafts and progress stay in the current browser, separated by account. They do not sync across devices.

## Credits

Built for the Silicon Valley Buildathon. The problem selection draws on [LeetCode study plans](https://leetcode.com/studyplan/leetcode-75/). AlgoLens uses its own teaching examples and explanations. Browser execution uses [LiveCodes Java Wasm](https://www.npmjs.com/package/@live-codes/java-wasm) and [Runno](https://github.com/taybenlor/runno). The [font licenses](public/fonts/) accompany Geist and JetBrains Mono. OpenAI tools assisted with development, tests, writing and the data structure illustration.

[Technical guide](docs/TECHNICAL-GUIDE.md) · [Classroom activity](docs/CLASSROOM.md) · [Demo guide](docs/DEMO.md) · [Deployment guide](docs/DEPLOYMENT.md)
