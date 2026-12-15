import type {ModelId} from "../algorithms/topics.ts";

// Optional follow-up questions. They may use different interfaces and constraints.
const related:Record<ModelId,string>={
  "digit-sum":"add-digits","number-palindrome":"palindrome-number","is-prime":"count-primes",
  gcd:"find-greatest-common-divisor-of-array",lcm:"smallest-even-multiple",
  "bubble-sort":"sort-an-array","selection-sort":"sort-an-array","insertion-sort":"insertion-sort-list",
  "sort-colors":"sort-colors","merge-sort":"sort-an-array",
  "linear-search":"find-first-and-last-position-of-element-in-sorted-array","binary-search":"binary-search",
  "search-insert":"search-insert-position","first-occurrence":"find-first-and-last-position-of-element-in-sorted-array",
  "upper-bound":"find-smallest-letter-greater-than-target",
  array:"running-sum-of-1d-array","array-maximum":"largest-number-at-least-twice-of-others",
  "consecutive-ones":"max-consecutive-ones","stock-profit":"best-time-to-buy-and-sell-stock","max-subarray":"maximum-subarray",
  "reverse-array":"reverse-string","remove-element":"remove-element","move-zeroes":"move-zeroes",
  "two-pointers":"two-sum-ii-input-array-is-sorted","water-container":"container-with-most-water",
  "prefix-sum":"running-sum-of-1d-array","highest-altitude":"find-the-highest-altitude","range-sums":"range-sum-query-immutable",
  "pivot-index":"find-pivot-index","valid-splits":"number-of-ways-to-split-array",
  "sliding-window":"maximum-average-subarray-i","minimum-window":"minimum-size-subarray-sum",
  "window-evens":"maximum-number-of-vowels-in-a-substring-of-given-length","shortest-window":"minimum-size-subarray-sum","flip-ones":"max-consecutive-ones-iii",
  "count-vowels":"determine-if-string-halves-are-alike","last-word":"length-of-last-word",
  "reverse-string":"reverse-string",string:"valid-palindrome","reverse-vowels":"reverse-vowels-of-a-string",
  "distinct-count":"contains-duplicate","hash-table":"unique-number-of-occurrences","first-duplicate":"contains-duplicate-ii",
  "two-sum":"two-sum","subarray-count":"subarray-sum-equals-k",
  "list-length":"middle-of-the-linked-list","list-middle":"middle-of-the-linked-list",
  "remove-list-value":"remove-linked-list-elements","linked-list":"reverse-linked-list","list-palindrome":"palindrome-linked-list",
  stack:"implement-stack-using-queues","balanced-parentheses":"valid-parentheses","minimum-add":"minimum-add-to-make-parentheses-valid",
  "adjacent-pairs":"remove-all-adjacent-duplicates-in-string","next-greater":"next-greater-element-i",
  queue:"implement-queue-using-stacks","rotate-queue":"design-circular-queue","recent-calls":"number-of-recent-calls",
  "ticket-time":"time-needed-to-buy-tickets","last-remaining":"find-the-winner-of-the-circular-game",
  factorial:"factorial-trailing-zeroes",recursion:"running-sum-of-1d-array","recursive-count":"count-elements-with-strictly-smaller-and-greater-elements",
  fibonacci:"fibonacci-number","power-two-n":"powx-n",
  "row-sums":"richest-customer-wealth","column-sums":"difference-between-ones-and-zeros-in-row-and-column",
  "diagonal-sum":"matrix-diagonal-sum",transpose:"transpose-matrix","rotate-image":"rotate-image",
  "tree-preorder":"binary-tree-preorder-traversal","tree-inorder":"binary-tree-inorder-traversal","tree-postorder":"binary-tree-postorder-traversal",
  "tree-depth":"maximum-depth-of-binary-tree","tree-left-leaves":"sum-of-left-leaves",
  "test-bit":"number-of-1-bits","toggle-bit":"minimum-bit-flips-to-convert-number","count-bits":"number-of-1-bits",
  "bit-complement":"complement-of-base-10-integer","power-of-two":"power-of-two"
};
export const leetcode=(id:ModelId)=>"https://leetcode.com/problems/"+related[id]+"/";
