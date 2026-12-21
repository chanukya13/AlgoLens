# <img src="app/icon.svg" width="32" height="32" alt="" /> UntilBase

**Until the logic clicks.**

UntilBase is an interactive debugger for learning data structures and algorithms. Predict the next step, trace a change in the code and find a small input that exposes a bug. Then write and test your solution in **Java, Python, C++ or JavaScript**.

[Open UntilBase](https://untilbase.vercel.app/) · [View the four-page walkthrough](docs/UntilBase-Walkthrough.pdf) · [Try Binary Search](https://untilbase.vercel.app/algorithms/binary-search/)

The live app requires a Gmail address and a separate UntilBase password. You can read the walkthrough without an UntilBase account.

## Can one line keep a search running forever?

Search for `3` in `[1, 3]`. The first midpoint is index `0`. Its value is `1`, so the target must be to the right. What should happen to the lower bound?

| Update | Next search interval | What happens |
| --- | --- | --- |
| `low = mid + 1` | Indices 1 through 1 | The next comparison finds 3 at index 1. |
| `low = mid` | Indices 0 through 1 | The search repeats the same interval. |

Try it in [What-If Lab](https://untilbase.vercel.app/what-if/). Select **Binary Search**, choose **Keep midpoint (low = mid)** and load the example. Compare the executions and jump to the first difference at step 7. Then open [Debug](https://untilbase.vercel.app/debug/) and select **Find counterexample** for the same change. Even one element can expose the bug.

The lesson is simple. Every unsuccessful comparison must shrink the remaining search interval.

## What students can do

| Area | Learning activity |
| --- | --- |
| [Learn](https://untilbase.vercel.app/algorithms/) | Explore 80 problems across 16 topics and compare 173 approaches. Follow the highlighted line and diagram. Turn on **Read aloud** to hear the calculation, branch and explanation. |
| Prediction mode | Predict the next pointer, decision or sum. With narration on, hear the question first and the verdict and reasoning after submitting. |
| [What-If Lab](https://untilbase.vercel.app/what-if/) | Edit the full function beside the original, compare outputs and replay simple conditions and numeric updates. |
| Debug | Investigate the first difference in a guided example and look for a small failing input. |
| [Practice](https://untilbase.vercel.app/problems/) | Complete a starter method, run examples or custom cases, and submit against the full problem test set. |
| [Playground](https://untilbase.vercel.app/playground/) | Run a complete console program with standard input and inspect output or errors. |
| Challenges, Mastery and Progress | Justify an approach, answer questions without hints and revisit concepts behind repeated mistakes. |

## Try your own change

Open **What-If Lab**, choose **Sum the Digits**, and select **Restore original**. In the right editor, change `while (n > 0)` to `while (n > 50)` in Java. Keep both inputs at `307`. Select **Compare executions**. The original returns 10. The edit returns 7 because the loop stops as soon as `n` becomes 30. Choose **Trace my edits** to compare those checks. On phones, choose **Modified** to use the whole width for editing, then **Both** to compare.

**Read aloud** is optional and uses the device’s browser speech service. Playback waits for each spoken step to finish. The voice depends on your browser and installed voices.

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
| `npm run verify:practice -- --lab` | Run the first example for each editable lesson in all four language runtimes. |
| `npm run build` | Create the static site in `out/`. |
| `npm start` | Serve the production build locally. |

In the reviewed release, **244 automated tests passed**. The practice verification also passed 890 cases in each language, for 3,560 case executions.

## How it works

- **Interface** uses Next.js App Router, TypeScript, Tailwind CSS, shadcn-style components, Lucide and Monaco Editor.
- **Lesson playback** uses immutable TypeScript snapshots. The code highlight, visualization and explanation all read from the same step. Rewinding restores that exact state.
- **Code execution** runs student programs in browser workers using WebAssembly. Practice checks returned values. Playground displays console output. First use downloads the selected runtime.
- **Feedback** uses trace-derived questions and explicit scoring rules. Debug covers 83 predefined changes. What-If runs custom edits in the selected language. Its optional replay records selected checks and values, with up to 240 observations per side.
- **Accounts** use Firebase Authentication. The browser saves practice drafts and progress separately for each account and site address. What-If edits last only for the current visit to the lab. They stay on the device and browser where you created them.

## Credits

Built for the Silicon Valley Buildathon. The problem selection draws on [LeetCode study plans](https://leetcode.com/studyplan/leetcode-75/). UntilBase uses its own teaching examples and explanations. Browser execution uses [LiveCodes Java Wasm](https://www.npmjs.com/package/@live-codes/java-wasm) and [Runno](https://github.com/taybenlor/runno). The [font licenses](public/fonts/) accompany Geist and JetBrains Mono. OpenAI tools assisted with development, tests, writing and the data structure illustration.

[Technical guide](docs/TECHNICAL-GUIDE.md) · [Classroom activity](docs/CLASSROOM.md) · [Demo guide](docs/DEMO.md) · [Deployment guide](docs/DEPLOYMENT.md)
