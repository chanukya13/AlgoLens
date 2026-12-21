# UntilBase — DSA learning, coding practice and Playground

UntilBase is a beginner DSA learning studio. Students can explore 16 topics, 80 interactive problems and 173 selectable approaches in Java, Python, C++ and JavaScript. The source examples follow deterministic TypeScript traces. Students can predict upcoming steps, investigate counterexamples and check understanding with practice questions.

## Appearance and Practice layout

- **Iris** is the site-wide design. The sun and moon button switches between light and dark mode. The interface uses Geist and the code editors use JetBrains Mono. Font files and licenses are in `public/fonts/`.
- Light or dark mode, desktop sidebar visibility and pane sizes are saved in this browser. They are separate from student drafts and progress.
- Open a problem, then use **Practice layout**. Wide screens offer the description on either side or tests across the bottom. Narrow screens offer **Tabbed** and **Stacked**. Drag a divider or focus it and press the arrow keys. Use Shift for larger steps. Double-click a divider or press Enter to reset sizes. The expand icons fill the work area with one panel. Escape restores the layout.
- Hover or focus an action to reveal its name. The play icon runs examples or the custom input. The cloud upload icon checks the full suite. Opening the sidebar gives access to **My Account** at the bottom.

## Write and test code

- **Practice** at `/problems/` lists the same 16 ordered topics and 80 original exercises as Learn. Open a lesson and select **Practice** to work on that exact problem. Read the statement, examples, return contract and constraints. On phones, use **Problem** and **Editor** to switch views.
- Choose Java, C++, Python or JavaScript. Complete the provided method and keep its name and parameters. **Run** checks two examples. **Custom** lets you edit the input before running. **Submit** checks the entire exercise suite and records a solve only when all tests pass. Follow a failed case to see its input and expected and actual outputs. A related LeetCode link opens separately and may use a different contract.
- **Playground** at `/playground/` runs complete programs. Change the starter or paste a single-file console program, set optional standard input and press **Run** or Ctrl/Command + Enter. **Stop** terminates that attempt. The starter adds whitespace-separated integers. Try 4, 8 and 15 separated by spaces and expect 27. Use class Main in Java, main() in C++, sys.stdin or input() in Python and stdin or readLine() in JavaScript.
- Drafts are stored on the current browser per Firebase UID, exercise and language. Use **Reset starter code** to discard one draft after confirmation. Do not enter credentials or private information. Progress reset clears solved markers and learning activity while preserving drafts. Passing a test set checks observed outputs only. Students can inspect the client-side test set. It cannot certify time complexity, their choice of algorithm or independent exam performance.

### Execution and validation

`lib/coding/starters.ts` uses mapped lesson signatures. `cases.ts` validates custom inputs with the same rules as the lesson and computes expectations from the trace. `judge.ts` generates a language-specific driver, compiles once per attempt, separates debug prints from return values, and compares typed results. It handles order-independent frequency maps, repeated search targets, mutable array prefixes and linked nodes. Learn and Debug still run deterministic traces of known methods. Student-written code gets output and case feedback without a line-by-line trace.

`scripts/prepare-runners.mjs` copies pinned assets into `public/runners/v1/` during install and build. Deploy the complete static export including those files. Each run gets a fresh worker, an in-memory filesystem and an eight-second execution limit after startup. Compiler startup has a separate timeout. Output is bounded to 65,536 characters. Source is limited to 65,536 characters and standard input to 32,768. Heavy programs may exceed device memory and compiler startup can take longer on phones.

Java uses [LiveCodes Java Wasm](https://www.npmjs.com/package/@live-codes/java-wasm) with javac and TeaVM. Java requires WebAssembly GC and the available class library is smaller than a desktop JDK. C++17, Python 3 and QuickJS use WebAssembly binaries from [Runno](https://github.com/taybenlor/runno) via its browser WASI implementation. The corresponding package license and notice files ship alongside the workers. Use a modern browser with workers, WebAssembly and DecompressionStream. First use downloads approximately 1–20 MB per language. No execution API key or external compilation service is required. This is a console environment with pre-supplied input. Node.js APIs, arbitrary package installation, live terminal prompts and desktop OS features are unavailable.

## Problem library

Search the library by topic or problem title. Every workspace begins with the topic, problem statement, constraints, example input, expected result and output format. Try a preset or edit the values and choose **Run trace**. Playback stays paused during edits. The expected result comes from the final step of the same immutable trace used for every frame of playback. Use the problem picker above the title to switch within a topic.

| Topic | Builds on | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Number Theory | Basic arithmetic | Sum the Digits | Palindrome Number | Check for a Prime Number | Greatest Common Divisor | Least Common Multiple |
| 2. Sorting | Number Theory | Bubble Sort | Selection Sort | Insertion Sort | Sort Three Colors | Merge Sort |
| 3. Searching | Sorting | Linear Search | Binary Search | Search Insert Position | First Occurrence | Upper Bound |
| 4. Arrays | Searching | Sum the Array | Find the Largest Element | Max Consecutive Ones | Best Time to Buy and Sell | Maximum Subarray |
| 5. Two Pointers | Arrays, Sorting | Reverse an Array In Place | Remove Element | Move Zeroes to the End | Pair Sum in a Sorted Array | Container With Most Water |
| 6. Prefix Sum | Arrays | Build a Prefix Sum Array | Highest Altitude | Range Sums of Length k | Find the Pivot Index | Count Valid Splits |
| 7. Sliding Window | Two Pointers, Prefix Sum | Maximum Window Sum | Minimum Window Sum | Most Even Values in a Window | Minimum Size Subarray Sum | Longest Ones With k Flips |
| 8. Strings | Arrays, Two Pointers | Count Vowels | Length of the Last Word | Reverse a String | Check for a Palindrome | Reverse Only the Vowels |
| 9. Hash Table | Arrays, Prefix Sum | Count Distinct Values | Build a Frequency Table | Index of the First Repeat | Two Sum | Count Subarrays With a Given Sum |
| 10. Linked List | Two Pointers | Count Linked List Nodes | Find the Middle Node | Remove Linked List Elements | Reverse a Linked List | Palindrome Linked List |
| 11. Stack | Arrays, Strings | Reverse Values with a Stack | Balanced Parentheses | Minimum Parentheses to Add | Remove Adjacent Duplicates | Next Greater Element |
| 12. Queue | Arrays, Stack | Process a Queue | Rotate a Queue | Number of Recent Calls | Time Needed to Buy Tickets | Last Person in Line |
| 13. Recursion | Stack, Number Theory | Factorial by Recursion | Sum an Array Recursively | Count a Target Recursively | Fibonacci Number | Compute 2 to the Power n |
| 14. Matrix | Arrays, Two Pointers | Sum Each Row | Sum Each Column | Main Diagonal Sum | Transpose a Matrix | Rotate a Square Matrix |
| 15. Binary Tree | Recursion, Queue | Preorder Traversal | Inorder Traversal | Postorder Traversal | Maximum Tree Depth | Sum of Left Leaves |
| 16. Bit Manipulation | Number Theory | Test a Bit | Toggle a Bit | Count Set Bits | Number Complement | Is It a Power of Two? |

First-time learners can use **Start first problem**. Each topic opens with a short primer and links to its prerequisites. Problem five ends with a question that applies the idea to a different setting. **Mark as complete** and **Completed · Undo** update a per-account browser checklist independently of graded responses. The library recommends the earliest problem left unchecked. Later topics remain available for review. Existing lesson links still work.

The sequence and teaching examples are original. Problem selection draws on [LeetCode 75](https://leetcode.com/studyplan/leetcode-75/) and [Top Interview 150](https://leetcode.com/studyplan/top-interview-150/). See [Max Consecutive Ones](https://leetcode.com/problems/max-consecutive-ones/), [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/), [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) and [Search Insert Position](https://leetcode.com/problems/search-insert-position/) for representative practice problems. UntilBase uses its own descriptions, smaller inputs and explicit output conventions for playback.

[Classroom demonstration and transfer activity](CLASSROOM.md)

## Compare solutions and play on a phone

Every problem offers two or three solution choices. Select **Compare all** to see the reasoning behind each time and space bound. The default is the original lesson method. The cost on a library card describes that method. **Better** may mean fewer passes, writes or allocations even when the asymptotic bound stays the same. Equivalent approaches use descriptive labels. Cases that optimize only time or memory say so. Each explanation identifies relevant output or auxiliary storage.

Changing the method starts a fresh paused trace and prediction session on the current valid input. Language, speed and layout are preserved. For **Count Linked List Nodes**, compare storing references, recursion and iterative traversal. Each follows n links. Iteration uses constant working memory while the others keep references or calls.

On phones **Play** opens a focused player. **Expand** does the same on demand. Try **Balanced**, **Code first** or **Visual first** while running. They rearrange a single mounted player so the step and playback speed stay intact. Your layout is remembered locally. Exit pauses the trace. Desktop and landscape support side-by-side panels. Tall data structures, long arrays, variable lists and long explanations can scroll within their own panels on small screens.

The debugger and assessments use the reference implementations and curated mutations. What-If also supports custom edits. Some long inner scans group repeated operations into one explained frame. Layout and trace storage never count toward an algorithm's complexity.

## Run locally

Requirements: Node.js 22.13+ (tested with Node 24), npm, and internet access for initial dependency installation.

```bash
npm ci
# Copy .env.example to .env.local and set your four Firebase Web SDK values.
npm run dev
```

Open http://localhost:3000.

```bash
npm test              # Node built-in unit and integration tests
npm run typecheck     # strict TypeScript
npm run verify:practice  # run the four packaged workers and all 320 solution checks
npm run lint          # Next.js + TypeScript ESLint
npm run build         # production Next.js static export to out/
npm start             # serve the exported production build
```

The build copies Monaco files into public/monaco/vs from the installed package. First access requires an internet connection and a Gmail-format account. The editor and traces run in the browser. The static export works on hosts with directory-index URLs.

## Learning modules

| Route | Function |
| --- | --- |
| /problems/ | Coding practice sheet with solved filters and 80 problem editors |
| /playground/ | Multi-language code editor, standard input and console output |
| /algorithms/ | Search, filter and open 80 workspaces with optional Prediction Mode |
| /debug/ | Bounded counterexample search, manual test input, minimization, first divergence and diagnosis |
| /what-if/ | Edit the entire function next to its reference, compare inputs and outputs, and replay decisions |
| /practice/ | 25 curated selection scenarios with required reasoning and valid alternative approaches |
| /mastery/ | Five independent objective questions per algorithm, varied deterministic retakes and score report |
| /misconceptions/ | 22-concept map, evidence counts, recommendations, trends and reset |

### Voice playback

Read aloud starts off. The step narration uses the calculation and branch taken in the same snapshot as the diagram. In Prediction mode, only the question and its options are spoken until submission or skip. Pausing, moving the timeline, changing the input or leaving the page cancels the current speech. Playback waits for the visual duration and speech completion. A missing or stalled browser voice falls back to text and normal playback.

### Prediction Mode

At up to six meaningful transitions per trace, playback pauses on the current frame and asks a numeric or multiple-choice question. The next frame and its explanation are withheld until the learner submits or skips. Continue exposes the actual state; backward navigation is possible, but seeking past unanswered questions is disabled. Restart or a new input begins a new prediction session. Skips are recorded but not graded.

### Safe debugging and experiments

Debug and the built-in What-If examples use controlled TypeScript mutations. The complete source stays visible in both What-If panes. Only an exact match to the original or a preset can use its guided trace.

For custom edits, the existing lesson runner computes the reference result and validates the inputs. The modified function runs in a disposable WebAssembly worker with the Practice driver, execution limits and output guards. Keep the function name and parameters. The lab shows both outputs and identifies different inputs separately. Changing the code or inputs clears previous results and stops any active worker. Edits are held in memory per language and lesson while the lab is open.

**Trace my edits** starts a separate run of each function with probes for single-line conditions and simple numeric assignments. A probe records its source line, name and observed value. Replay pairs up to 240 observations per side in execution order and highlights the first difference in names or values. These are partial observations. They can miss operations in nested expressions, compound statements, custom types or multiline conditions. A replay with a different returned value or a compilation error is discarded. The original comparison stays available.

- Binary Search: low = mid; low < high.
- Bubble Sort: i < end - 1; i <= end.
- Sliding Window: omit outgoing subtraction; initialize maximum to zero.
- Foundations: one focused mutation for each of the original nine foundation lessons (incorrect accumulator, palindrome condition, double counting, wrong removal end, broken link, wrong base case, incorrect pair condition or dropped prefix).

The other 68 exercises each include a specific mutation and diagnostic question. The debugger checks short inputs appropriate to each domain, including small integer pairs, numeric boundaries, short text examples, rectangular grids and valid windows. Across the site there are 83 supported mutations.

For the original models, search enumerates arrays in increasing length 0–4 over values [-1, 0, 1], using sorted inputs and targets [-2, -1, 0, 1, 2] for Binary Search and Two Pointers and each valid k for Sliding Window. The first failure is validated against the reference, with deletion-based minimization preserving the failure class. Manual custom input supports all signed Java int values up to 24 entries. The String lab accepts up to 24 printable ASCII characters, interpreted literally and case-sensitively. Bounded string counterexamples use a, b and c. A passing case or inconclusive search is never a proof of correctness. Duplicate Binary Search matches are compared semantically, so any valid matching index is accepted.

Repeated binary bounds are detected and stopped; the mutated Bubble Sort models an actual out-of-bounds exception. Reference and variant traces use the same immutable trace contract. Comparison aligns recorded step ordinals (not independent source-level debugger clocks), retains a shorter run's terminal frame, and highlights variable differences. Different arrays can diverge at step 1; invalid reference inputs are not executed.

### Progress and scoring

The [learning repository](../lib/learning/repository.ts) stores version 2 progress in `localStorage`. It validates events, migrates version 1 responses, removes duplicate event IDs and supports reset. The UI reports unavailable storage and falls back to in-memory progress. Progress survives reloads and navigation within the same browser profile and origin. No inferred or simulated user activity is inserted.

Each real response is tagged with one or more concept IDs, source, session ID, stable question ID, outcome, and timestamp. Observations and skipped questions are visible but excluded from accuracy. A concept is unattempted without graded evidence, developing otherwise, and demonstrated only after ≥3 graded answers, ≥2 distinct question IDs and ≥75% accuracy over its most recent five graded responses. Two incorrect answers in those five flag recurring mistakes. Independent evidence is tracked separately.

Challenges award credit only when an accepted strategy and matching reasoning factor are selected. The assessments use objective reasoning choices and trace-derived numeric/choice questions; feedback and explanations are withheld in the UI until submission. There are no automated free-text judgments. Assessments require all five answers; mastery is demonstrated only with two different completed sessions each scoring ≥80%, including the latest. This is a learning estimate, not formal certification. Since grading is client-side, assessment mode is not a secure/proctored examination.

## Architecture

```text
app/                         Next.js App Router
  algorithms/[id]/           All 80 learning workspaces
  problems/[id]/             Coding workspaces for each problem
  playground/                Free-form program editor
  [future]/                  Five fully implemented module routes
components/
  app-shell.tsx             Shared responsive navigation, theme, progress provider
  ui/                       shadcn-style primitives
  learning/                 Monaco, visual renderer, playback workspace, catalog
  coding/                   Practice sheet, editor, problem statement and test results
  intelligence/             Prediction card, reusable questions, comparison,
                            debug/experiment, challenges, mastery, progress
lib/
  algorithms/               Pure trace generators, source line mappings, registry
    topics.ts               Topic order, stable problem IDs and input display
    problem-info.ts         Statements and output contracts for all 80 problems
    exercises/              Shared source helpers, trace validation and 36 exercises
    course/                 32 further lessons with alternate approaches and mutations
    approaches/             Catalog, cost reasoning and alternate trace generators
  playback.ts               Pure Phase 1 navigation reducer
  learning/
    models.ts               Question, event, concept and score definitions
    repository.ts           Versioned storage adapter
    progress.ts             Transparent aggregation and mastery criteria
    predictions.ts          Questions from trace transitions
    variants.ts             Supported mutation engine, reference comparisons,
                            bounded search, minimization and divergence
    challenges.ts           Curated strategy cases + deterministic rubric
    mastery.ts              Seeded assessment generator and grading
tests/                       Phase 1 unit tests + Phase 2 learning tests and
                             integrated Binary Search service journey
scripts/                     Monaco assets, development and production serving
```

The pure algorithm definitions generate deeply frozen Trace objects, with deterministic array snapshots, variables, pointers, ranges, highlights, stable symbolic source-line IDs, explanations and terminal outcomes. Every Phase 1 panel consumes the same frame. Phase 2 shares the trace contract and adds safe template mutations, deterministic questions, transparent rubric services and learning events. No LLM is the execution or scoring authority.

### Manual browser smoke test

1. Open Binary Search and enable Prediction Mode; advance until the question pauses playback. Answer one incorrectly, skip one, then answer the remaining questions. Verify summary, terminal result and gating.
2. Open What-If Lab. Compare [1,3], target 3, reference vs low = mid. Jump to the differing low pointer; inspect stopped execution. Try sorted vs unsorted preset and see validation.
3. Go to Debug, select a mutation, Find counterexample, inspect paired frames and submit diagnosis. Try Bubble Sort overrun and Sliding Window no-subtract.
4. Complete at least two selection scenarios, selecting both strategy and reason.
5. Begin Mastery for Binary Search. Verify no answer feedback appears after selecting responses; submit all five and view report. Retake for a different question set.
6. Review Progress; verify evidence counts and recent accuracy. Reload to confirm persistence, and use explicit confirmation for reset (only on disposable test data).

## Scope and known limitations

- The current library contains 80 primary methods and 93 alternate choices. Several problems share techniques and mapped snippets. Learn and What-If use mapped templates. Practice and Playground run student code separately. The visualization is a trace of known TypeScript implementations. Teaching counters and visual interval variables may not appear in the displayed source.
- Lists use at most 24 signed 32-bit integers. Trees are complete and entered level by level without gaps. Matrices are entered in row order with a column count. Bit exercises use unsigned 16-bit inputs. Factorial accepts 0 through 12. GCD and LCM accept two positive integers up to one million. The prime checker accepts 0 through one million. Sliding Window uses bounded exact sums matching Java long semantics. Shown complexity is the algorithm's complexity, not the snapshot history's memory use.
- Counterexample search is intentionally bounded, not symbolic verification or exhaustive proof for all integers and lengths. Minimized examples are reduced within the search/edit rules.
- Misconception status reflects actual local responses; it cannot diagnose a student's internal understanding with certainty. Assessments are not proctored; answers exist in client-side code but are not rendered until submission.
- Guided explanations are deterministic and rules-based. This version has no AI endpoint, free-form chat or cloud analytics. A signed-in Firebase session is required to enter the studio.

## Account access

The shared shell checks the Firebase session before mounting navigation, lessons or progress. Signed-out visitors see sign-in even when opening a direct lesson link. Choose **Create account**, enter a Gmail address and a separate UntilBase password, then start learning immediately. Passwords require 12–128 characters and an uppercase letter, a lowercase letter, a digit and a supported special character. Registration sends no verification email. Earlier accounts with an unconfirmed address can sign in. The requested lesson is preserved. Only the explicit password recovery action requests an email.

Checking the address format does not prove that a student owns the inbox. A typo could create an account that the student cannot recover. Treat the account as a way to enter this learning app. Keep grading, identity verification and private records in a separate trusted system.

The static client gates navigation and local progress. It ships public educational assets to the browser. Any future private APIs, grades or cloud files will need independent server-side authorization. Auth state is provided by Firebase, never a user-settable local flag.

## Firebase configuration

Follow the [deployment guide](DEPLOYMENT.md). Set all four public Firebase values from `.env.example` before running or building the application. Keep private keys out of the repository. Configure a matching password policy in Firebase. Progress is local to a browser and account.

## Additional test commands
```sh
npm run verify:examples         # trusted source snippets, uses available local compilers
npx playwright install chromium
npm run test:e2e                # reproducible desktop + phone browser test suite
```
The optional Playwright suite starts a dedicated dev server with demo project identifiers and local fixtures. Stop other servers on port 3000 first. It covers sign-up, progress, problem navigation, method changes and phone layouts. The Node service test uses a demo Firebase instance with a loopback emulator and fixture responses. Live registration and password recovery need a test address you control.

The optional source example checks require Java 11 or newer, Python 3, g++ with C++17 support and Node.js. The browser coding exercises use the packaged WebAssembly runtimes.

## Credits

See [the project README](../README.md#credits) for the development tools, teaching references, licensing and artwork credits.
