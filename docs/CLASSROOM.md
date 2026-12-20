# UntilBase | A first DSA class

**A 12-minute demonstration for students and faculty**

Students often know what answer a program prints but struggle to explain a single update. Ask them to predict a change, trace it, then reuse the idea on an unfamiliar input.

[Open UntilBase](https://algolens-dsa-lab.majorcoil32.chatgpt.site/) · [Learning path](https://algolens-dsa-lab.majorcoil32.chatgpt.site/algorithms/)

## Before the session

Use a projector or one phone per pair. Sign in before projecting. A new account needs a Gmail address and a separate UntilBase password. No email confirmation is required. A shared lesson link opens the requested problem after sign-in. Students can follow along on paper without sharing any credentials.

## Demonstrate one idea, then change the problem

| Time | Student activity | What to listen for |
| --- | --- | --- |
| 0–2 min | Write 307 on the board. Ask how to find the last digit without reading the number as text. | Dividing by 10 leaves a remainder of 7. The integer quotient 30 is the next input. |
| 2–5 min | Open [Sum the Digits](https://algolens-dsa-lab.majorcoil32.chatgpt.site/algorithms/digit-sum/). Choose Java. Enable Prediction mode, then use Next. Pause before removing the first digit. | The student distinguishes the value being reduced from the total being built. |
| 5–7 min | Change the input to 4050. Predict the sequence of digits and the final total on paper, then run the trace. | The digits are 0, 5, 0, 4. A zero digit contributes nothing but still consumes a step. The answer is 9. |
| 7–10 min | Open [Palindrome Number](https://algolens-dsa-lab.majorcoil32.chatgpt.site/algorithms/number-palindrome/). Ask which line must change if we want to build a reversed number instead of a sum. Try 121 and 120. | Keep the remainder and division. Replace addition with `reverse = reverse * 10 + digit`. Compare the result to the original. |
| 10–12 min | Hide the screen. Ask each pair to write pseudocode for counting all zeros in 5020, then discuss the input 0. | Count only zero remainders. The expected counts are 2 and 1. Treat zero itself as a one-digit input. |

## A small pilot

Run the same unfamiliar task individually a week later with different numbers. Ask students to name the variables, state when the loop stops, explain the update and handle zero. Record these observations separately from whether they completed a lesson. A student who can adapt the loop has shown more than recognition of a worked example.

Students can mark problems complete and resume on the same browser. Progress is local and self-reported. Account creation does not establish inbox ownership or college identity. Keep official attendance, marks and confidential records in college systems.
