import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-merge-sort", name: "Merge Sort", shortName: "Merge Sort", family: "Sorting",
  summary: "Recursively split data into small runs, then merge sorted runs back together.",
  origin: "John von Neumann described merge sorting in a 1945 manuscript written during the early development of electronic computers. Its divide-and-merge structure is a foundational sorting method and remains useful when stable ordering is required.",
  originReference: { label: "Smithsonian catalog: First Draft of a Report on the EDVAC (1945)", href: "https://library.si.edu/digital-library/book/firstdraftofrepo00vonn" },
  preconditions: ["Values have a consistent ordering.", "The standard array implementation uses an auxiliary buffer."],
  invariant: "Every produced run is sorted and contains exactly the elements from its source runs.",
  time: "Best/Average/Worst O(n log n)", space: "O(n) auxiliary buffer",
  uses: ["Stable sorting", "Sorting linked lists", "External sorting of data larger than memory"],
  caveats: ["The usual array implementation needs an auxiliary buffer.", "For external sorting, merge runs are streamed from storage instead of keeping the full input in memory."],
  code: `function mergeSort(a) {\n  if (a.length < 2) return a;\n  const mid = Math.floor(a.length / 2);\n  const left = mergeSort(a.slice(0, mid));\n  const right = mergeSort(a.slice(mid));\n  const out = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) {\n    out.push(left[i] <= right[j] ? left[i++] : right[j++]);\n  }\n  return out.concat(left.slice(i), right.slice(j));\n}`,
  trace: [
    { title: "Start with the input", detail: "The input is [42, 15, 36, 8, 27, 51, 19, 33]. Merge sort does not compare values during the split phase." },
    { title: "Split into halves", detail: "Divide the eight values into [42, 15, 36, 8] and [27, 51, 19, 33]. Each half will be sorted independently." },
    { title: "Split into pairs", detail: "Split again into [42, 15], [36, 8], [27, 51], and [19, 33]. The left and right subproblems remain separate." },
    { title: "Reach single values", detail: "Divide every pair into one-element runs. A single value is already sorted, so recursion bottoms out here." },
    { title: "Merge the first pair", detail: "Compare 42 with 15. Emit 15 first, then append the remaining 42 to form the sorted run [15, 42]." },
    { title: "Merge the second pair", detail: "Compare 36 with 8. Emit 8, then 36; the next run is [8, 36]." },
    { title: "Merge the left half", detail: "Compare [15, 42] with [8, 36]. Emit 8, 15, 36, then 42 to produce [8, 15, 36, 42]." },
    { title: "Merge the third pair", detail: "Compare 27 and 51. They are already in order, so preserve the run [27, 51]." },
    { title: "Merge the fourth pair", detail: "Compare 19 and 33. Preserve the sorted run [19, 33]." },
    { title: "Merge the right half", detail: "Combine [27, 51] with [19, 33] by repeatedly taking the smaller front value. The result is [19, 27, 33, 51]." },
    { title: "Merge the final runs", detail: "Compare [8, 15, 36, 42] with [19, 27, 33, 51]. Emit the smaller front each time until both runs are empty." },
    { title: "Verify the result", detail: "The final run is [8, 15, 19, 27, 33, 36, 42, 51]. Every input value appears exactly once and the output is sorted." },
  ], visual: "merge",
}
export default lesson
