import type { Emit, Finish } from "./exercises/kit.ts";
import { calculate, check } from "./working.ts";

type Strategy = "square" | "strict-square" | "linear";

// Both examples use the same remainder check. Only the bound and the way the
// divisor advances differ. Keep one event per line for the source highlighter.
export function tracePrime(n: number, strategy: Strategy, emit: Emit, done: Finish) {
  const linear = strategy === "linear", strict = strategy === "strict-square";
  const small = n < 2;
  emit(linear ? "guard" : "small", "Is the number below 2?",
    small ? "A prime must be at least 2. Return false here." : "The number is at least 2. Skip this return and look for a divisor.",
    {n}, {work: check("if", `${n} < 2`, small, "Return false", "Start at 2")});
  if (small) {
    return done("false", "A prime needs two different positive divisors, 1 and itself.", {n},
      {work: calculate("return false", `${n} is not prime`)}, linear ? "small" : "reject");
  }

  let d = 2, first = 2;
  if (!linear) {
    emit("init", "Start with divisor 2", "1 divides every number. Try 2 first and see if it leaves a remainder.",
      {n,d}, {work: calculate("d = 2", undefined, "Check the while condition")});
  }
  for (;;) {
    const square = d * d;
    const inside = linear ? d < n : strict ? square < n : square <= n;
    // The linear example can perform nearly a million checks. Keep small
    // inputs exact and label every skipped group, including the final one.
    if (linear && n > 1000 && d > 17 && d < n-1 && (d-1) % 4096 !== 0 && n % d !== 0) {
      d++;
      continue;
    }
    const grouped = first < d;
    const bound = strict ? "<" : "≤";
    const condition = linear
      ? check("for", `${d} < ${n}`, inside, "Test the divisor", "Return true")
      : check("while", `${d} × ${d} ${bound} ${n}`, inside, "Test the divisor", "Return true", `${square} ${bound} ${n}`);
    const explanation = linear
      ? (grouped ? `Divisors ${first} through ${d-1} all left a remainder. ` : "") +
        (inside ? `Try ${d} because it is smaller than ${n}.` : "Reaching the number itself ends the search.")
      : inside
        ? square === n
          ? "The square equals the input. The ≤ sign includes this divisor, so test it too."
          : `${square} is less than ${n}. Test whether ${d} divides ${n} evenly.`
        : strict && square === n
          ? "The changed test excludes equality and skips a possible factor."
          : `If both factors were at least ${d}, their product would be at least ${square}, above ${n}.`;
    emit("loop", linear ? (grouped ? `Skip ahead to divisor ${d}` : "Is another divisor in range?") : `Should we test ${d}?`,
      explanation, {n,d}, {work: condition});
    if (!inside) break;

    const remainder = n % d, factor = remainder === 0;
    const division = `${n} = ${d} × ${Math.floor(n/d)} + ${remainder}.`;
    emit("test", `Does ${d} divide ${n} exactly?`,
      factor ? `${division} No remainder means ${d} is a factor.`
        : `${division} % gives the remainder, ${remainder}. Skip return false.`,
      {n,d,remainder}, {
        work: check("if", `${n} % ${d} = ${remainder}`, factor, "Return false", linear ? "Next divisor" : "Add 1 to d", `${remainder} == 0`),
        question: [`What remainder will division by ${d} give?`, remainder]
      });
    if (factor) {
      return done("false", `${d} × ${n/d} = ${n}. We found a divisor other than 1 and ${n}.`, {n,d},
        {work: calculate("return false", `${n} is composite`)}, linear ? "factor" : "composite");
    }
    d++;
    first = d;
    if (!linear) {
      emit("next", "Move to the next divisor",
        `${d-1} left a remainder. Add 1 and check the loop again for ${d}.`,
        {n,d}, {work: calculate(`d = ${d-1} + 1`, `d = ${d}`, "Back to while", true)});
    }
  }
  const why = strict && d*d === n
    ? `This version skipped ${d} × ${d} = ${n}. Its true result misses a factor.`
    : d === 2 ? `There are no possible divisors to try. Only 1 and ${n} divide ${n}.`
    : `No number from 2 to ${d-1} divides ${n} evenly. Only 1 and ${n} do.`;
  done("true", why, linear ? {n} : {n,d}, {work: calculate("return true", strict ? "Modified result" : `${n} is prime`)});
}
