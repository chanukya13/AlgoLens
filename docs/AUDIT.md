# Release checks

The Iris release covers 16 topics, 80 problems, 173 selectable approaches, four coding languages and 83 supported algorithm changes.

## Repeatable checks

| Check | Evidence |
| --- | --- |
| `npm test` | 244 tests passed. Cases include algorithm outputs, frozen traces, source line mapping, playback, problem contracts, account gates, grading and progress. |
| `npm run typecheck` | Strict TypeScript checks passed. |
| `npm run verify:practice` | The packaged Java, Python, C++ and JavaScript workers each ran all 80 reference solutions against 890 cases. |
| `npm run build` | Next.js produced a static export with the editor and language assets. |

## Changes prompted by testing

- **A shared link opened without sign-in.** A shared account gate now covers direct links as well as the dashboard. The automated tests exercise both new and returning sessions with fixture data.
- **Phone playback split the lesson across screens.** The focused player keeps the active code, diagram, values and explanation together. We tested portrait and landscape layouts down to 320 pixels wide. A layout switch during a 12-node recursive count preserved the node, call depth and line at step 21 of 37.
- **An edit left the old trace active.** Playback and prediction now pause when an edit makes the current trace stale. A new valid input regenerates the trace.
- **Two examples missed a boundary error.** A Java binary search with inclusive endpoints and a strict loop guard passed both examples. The full suite exposed the skipped candidate in a one-element array. Including equality raised the result from 10/13 to 13/13.

## Limits of the checks

The Firebase SDK test uses an isolated fixture. Test real account creation, password reset and return links with an address you control before a public demonstration. Browser viewport checks cannot establish performance on every phone. A passing practice submission establishes agreement with the supplied cases. Guided debugging searches a bounded set of inputs. Learner progress stays in the current browser. No classroom learning outcomes have been measured.
