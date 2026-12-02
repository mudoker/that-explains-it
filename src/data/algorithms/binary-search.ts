import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-binary-search", name: "Binary Search", shortName: "Binary Search", family: "Search",
  summary: "Find a value in sorted data by repeatedly halving the only interval where it can still occur.",
  origin: "John Mauchly described binary search during the 1946 Moore School Lectures. Early published versions had size restrictions; a formulation valid for arbitrary array lengths followed later, so the loop invariant matters as much as the midpoint idea.",
  originReference: { label: "Knuth, The Art of Computer Programming, §6.2.1 (history)", href: "https://rtheunissen.github.io/bst/docs/references/1973_knuth_taocp_vol_3_section_6.pdf" },
  preconditions: ["Input is sorted in ascending order.", "The searched range supports random access."],
  invariant: "If the target exists, it is always within the inclusive range [low, high].",
  time: "Best O(1) · Average/Worst O(log n)", space: "O(1) iterative",
  uses: ["Searching sorted arrays", "Lower/upper-bound lookup", "Finding a threshold in a monotone function"],
  caveats: ["A single binary search may return any matching duplicate; use lower-bound logic for the first match.", "Linked lists do not get the same logarithmic benefit because finding the middle is not constant time."],
  code: `function binarySearch(values, target) {\n  let low = 0;\n  let high = values.length - 1;\n\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (values[mid] === target) return mid;\n    if (values[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
  trace: [
    { title: "Set the search bounds", detail: "The sorted input is [8, 15, 19, 27, 33, 36, 42, 51]. Set low=0 and high=7; the target 33 must remain inside these inclusive bounds." },
    { title: "Choose the midpoint", detail: "Compute mid = low + floor((high-low)/2) = 3. This avoids overflow from adding two large indices." },
    { title: "Compare the middle value", detail: "values[3] is 27. Since 27 is less than 33 and the array is sorted, every index from 0 through 3 can be discarded." },
    { title: "Move the lower bound", detail: "Set low=mid+1=4. The possible range is now indices 4–7; the invariant still contains the target." },
    { title: "Probe the new midpoint", detail: "Compute mid = 4 + floor((7-4)/2) = 5. The next comparison checks values[5], which is 36." },
    { title: "Discard the upper half", detail: "36 is greater than 33. Sorted order proves that indices 5–7 are all too large, so none can hold the target." },
    { title: "Move the upper bound", detail: "Set high=mid-1=4. The interval contracts to the single candidate at index 4." },
    { title: "Confirm the candidate", detail: "The midpoint is now index 4 and values[4] equals 33. Return index 4." },
    { title: "Check the stopping condition", detail: "The search stops immediately after the match. If low had moved above high instead, the invariant would prove that the target is absent." },
  ], visual: "binary",
}
export default lesson
