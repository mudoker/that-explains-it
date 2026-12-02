import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-quick-sort", name: "Quick Sort", shortName: "Quick Sort", family: "Sorting",
  summary: "Partition an array around a pivot, then sort the smaller and larger partitions recursively.",
  origin: "Tony Hoare devised Quicksort in 1959 while working on machine translation. He published Algorithm 64 in 1961, followed by a fuller analysis in The Computer Journal in 1962.",
  originReference: { label: "Hoare, Algorithm 64: Quicksort (1961)", href: "https://doi.org/10.1145/366622.366644" },
  preconditions: ["Values can be compared consistently.", "The input is mutable for the in-place version shown."],
  invariant: "After partitioning, all values before the pivot are ≤ pivot and all values after it are > pivot.",
  time: "Average O(n log n) · Worst O(n²)", space: "Average O(log n) · Worst O(n) call stack",
  uses: ["General in-memory sorting", "Partition-based selection (Quickselect)", "Systems where locality and low extra memory matter"],
  caveats: ["A consistently poor pivot can cause quadratic work; randomized or median-based pivots reduce this risk.", "This in-place version is unstable, so equal values may change relative order."],
  code: `function quickSort(a, low = 0, high = a.length - 1) {\n  if (low >= high) return a;\n  const pivot = a[high];\n  let boundary = low;\n  for (let scan = low; scan < high; scan++) {\n    if (a[scan] <= pivot) {\n      [a[boundary], a[scan]] = [a[scan], a[boundary]];\n      boundary++;\n    }\n  }\n  [a[boundary], a[high]] = [a[high], a[boundary]];\n  quickSort(a, low, boundary - 1);\n  quickSort(a, boundary + 1, high);\n  return a;\n}`,
  trace: [
    { title: "Choose the pivot", detail: "Begin with [42, 15, 36, 8, 27, 51, 19, 33]. This Lomuto version uses the last value, 33, as the pivot and sets the boundary to index 0." },
    { title: "Compare 42", detail: "42 is greater than the pivot, so leave it on the right side. The boundary stays at index 0." },
    { title: "Move 15 left", detail: "15 is less than or equal to 33. Swap it with the value at the boundary, then advance the boundary to index 1." },
    { title: "Compare 36", detail: "36 is greater than 33, so it stays in the unclassified region. The boundary remains at index 1." },
    { title: "Move 8 left", detail: "8 is less than the pivot. Swap it to index 1, immediately after 15, and advance the boundary." },
    { title: "Move 27 left", detail: "27 is also less than 33. Move it before the boundary so the left partition remains composed only of values ≤ pivot." },
    { title: "Compare 51", detail: "51 is greater than 33, so it remains in the right partition. No swap is needed." },
    { title: "Move 19 left", detail: "19 is less than 33. Move it to the boundary; the left partition now contains 15, 8, 27, and 19." },
    { title: "Place the pivot", detail: "Swap 33 with the value at the boundary. The array becomes [15, 8, 27, 19, 33, 51, 42, 36]; index 4 is final." },
    { title: "Partition the left side", detail: "Repeat on indices 0–3 using pivot 19. The pivot lands after 15 and 8, leaving smaller values to its left." },
    { title: "Partition the right side", detail: "Sort indices 5–7 around pivot 36. Then recursively partition the remaining unsorted ranges." },
    { title: "Return the sorted array", detail: "When every range has at most one value, recursion ends and the array is [8, 15, 19, 27, 33, 36, 42, 51]." },
  ], visual: "quick",
}
export default lesson
