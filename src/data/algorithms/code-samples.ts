import type { AlgorithmLesson, CodeLanguage, CodeSample } from "./types"

type Samples = Record<CodeLanguage, { label: string; code: string }>

const examples: Record<string, Samples> = {
  "dsa-binary-search": {
    javascript: { label: "JavaScript", code: `function binarySearch(values, target) {\n  let low = 0;\n  let high = values.length - 1;\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (values[mid] === target) return mid;\n    if (values[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}` },
    java: { label: "Java", code: `static int binarySearch(int[] values, int target) {\n  int low = 0;\n  int high = values.length - 1;\n  while (low <= high) {\n    int mid = low + (high - low) / 2;\n    if (values[mid] == target) return mid;\n    if (values[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}` },
    cpp: { label: "C++", code: `int binarySearch(const vector<int>& values, int target) {\n  int low = 0;\n  int high = static_cast<int>(values.size()) - 1;\n  while (low <= high) {\n    int mid = low + (high - low) / 2;\n    if (values[mid] == target) return mid;\n    if (values[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}` },
  },
  "dsa-quick-sort": {
    javascript: { label: "JavaScript", code: `function quickSort(a, low, high) {\n  if (low >= high) return;\n  const pivot = a[high];\n  let wall = low;\n  for (let scan = low; scan < high; scan++) {\n    if (a[scan] <= pivot) {\n      [a[wall], a[scan]] = [a[scan], a[wall]];\n      wall++;\n    }\n  }\n  [a[wall], a[high]] = [a[high], a[wall]];\n  quickSort(a, low, wall - 1);\n  quickSort(a, wall + 1, high);\n}` },
    java: { label: "Java", code: `static void quickSort(int[] a, int low, int high) {\n  if (low >= high) return;\n  int pivot = a[high];\n  int wall = low;\n  for (int scan = low; scan < high; scan++) {\n    if (a[scan] <= pivot) {\n      swap(a, wall, scan);\n      wall++;\n    }\n  }\n  swap(a, wall, high);\n  quickSort(a, low, wall - 1);\n  quickSort(a, wall + 1, high);\n}` },
    cpp: { label: "C++", code: `void quickSort(vector<int>& a, int low, int high) {\n  if (low >= high) return;\n  int pivot = a[high];\n  int wall = low;\n  for (int scan = low; scan < high; scan++) {\n    if (a[scan] <= pivot) {\n      swap(a[wall], a[scan]);\n      wall++;\n    }\n  }\n  swap(a[wall], a[high]);\n  quickSort(a, low, wall - 1);\n  quickSort(a, wall + 1, high);\n}` },
  },
  "dsa-merge-sort": {
    javascript: { label: "JavaScript", code: `function mergeSort(a) {\n  if (a.length <= 1) return a;\n  const mid = Math.floor(a.length / 2);\n  const left = mergeSort(a.slice(0, mid));\n  const right = mergeSort(a.slice(mid));\n  const out = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) {\n    if (left[i] <= right[j]) out.push(left[i++]);\n    else out.push(right[j++]);\n  }\n  while (i < left.length) out.push(left[i++]);\n  while (j < right.length) out.push(right[j++]);\n  return out;\n}` },
    java: { label: "Java", code: `static int[] mergeSort(int[] a) {\n  if (a.length <= 1) return a;\n  int mid = a.length / 2;\n  int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));\n  int[] right = mergeSort(Arrays.copyOfRange(a, mid, a.length));\n  int[] out = new int[a.length];\n  int i = 0, j = 0, k = 0;\n  while (i < left.length && j < right.length) {\n    out[k++] = left[i] <= right[j] ? left[i++] : right[j++];\n  }\n  while (i < left.length) out[k++] = left[i++];\n  while (j < right.length) out[k++] = right[j++];\n  return out;\n}` },
    cpp: { label: "C++", code: `vector<int> mergeSort(vector<int> a) {\n  if (a.size() <= 1) return a;\n  int mid = static_cast<int>(a.size()) / 2;\n  vector<int> left = mergeSort(vector<int>(a.begin(), a.begin() + mid));\n  vector<int> right = mergeSort(vector<int>(a.begin() + mid, a.end()));\n  vector<int> out;\n  int i = 0, j = 0;\n  while (i < left.size() && j < right.size()) {\n    if (left[i] <= right[j]) out.push_back(left[i++]);\n    else out.push_back(right[j++]);\n  }\n  while (i < left.size()) out.push_back(left[i++]);\n  while (j < right.size()) out.push_back(right[j++]);\n  return out;\n}` },
  },
  "dsa-bfs": {
    javascript: { label: "JavaScript", code: `function bfs(graph, start) {\n  const queue = [start];\n  const seen = new Set([start]);\n  while (queue.length) {\n    const node = queue.shift();\n    visit(node);\n    for (const next of graph[node]) {\n      if (seen.has(next)) continue;\n      seen.add(next);\n      queue.push(next);\n    }\n  }\n}` },
    java: { label: "Java", code: `static void bfs(Map<String, List<String>> graph, String start) {\n  Queue<String> queue = new ArrayDeque<>();\n  Set<String> seen = new HashSet<>();\n  queue.add(start); seen.add(start);\n  while (!queue.isEmpty()) {\n    String node = queue.remove();\n    visit(node);\n    for (String next : graph.get(node)) {\n      if (seen.contains(next)) continue;\n      seen.add(next);\n      queue.add(next);\n    }\n  }\n}` },
    cpp: { label: "C++", code: `void bfs(Graph& graph, int start) {\n  queue<int> pending;\n  unordered_set<int> seen;\n  pending.push(start); seen.insert(start);\n  while (!pending.empty()) {\n    int node = pending.front(); pending.pop();\n    visit(node);\n    for (int next : graph[node]) {\n      if (seen.count(next)) continue;\n      seen.insert(next);\n      pending.push(next);\n    }\n  }\n}` },
  },
  "dsa-dijkstra": {
    javascript: { label: "JavaScript", code: `function dijkstra(graph, start) {\n  const dist = new Map([[start, 0]]);\n  const pending = new MinPriorityQueue();\n  pending.push(start, 0);\n  while (!pending.isEmpty()) {\n    const { node, cost } = pending.pop();\n    if (cost !== dist.get(node)) continue;\n    for (const [next, weight] of graph[node]) {\n      const candidate = cost + weight;\n      if (candidate >= (dist.get(next) ?? Infinity)) continue;\n      dist.set(next, candidate);\n      pending.push(next, candidate);\n    }\n  }\n  return dist;\n}` },
    java: { label: "Java", code: `static Map<Node, Integer> dijkstra(Graph graph, Node start) {\n  Map<Node, Integer> dist = new HashMap<>();\n  PriorityQueue<Entry> pending = new PriorityQueue<>();\n  dist.put(start, 0); pending.add(new Entry(start, 0));\n  while (!pending.isEmpty()) {\n    Entry current = pending.remove();\n    if (current.cost() != dist.get(current.node())) continue;\n    for (Edge edge : graph.edges(current.node())) {\n      int candidate = current.cost() + edge.weight();\n      if (candidate >= dist.getOrDefault(edge.to(), INF)) continue;\n      dist.put(edge.to(), candidate);\n      pending.add(new Entry(edge.to(), candidate));\n    }\n  }\n  return dist;\n}` },
    cpp: { label: "C++", code: `Distances dijkstra(const Graph& graph, int start) {\n  Distances dist;\n  priority_queue<Entry, vector<Entry>, Greater> pending;\n  dist[start] = 0; pending.push({0, start});\n  while (!pending.empty()) {\n    auto [cost, node] = pending.top(); pending.pop();\n    if (cost != dist[node]) continue;\n    for (auto [next, weight] : graph[node]) {\n      int candidate = cost + weight;\n      if (candidate >= dist.get(next, INF)) continue;\n      dist[next] = candidate;\n      pending.push({candidate, next});\n    }\n  }\n  return dist;\n}` },
  },
  "dsa-a-star": {
    javascript: { label: "JavaScript", code: `function aStar(start, goal, graph, h) {\n  const open = new MinPriorityQueue();\n  const g = new Map([[start, 0]]);\n  const parent = new Map();\n  open.push(start, h(start));\n  while (!open.isEmpty()) {\n    const node = open.pop();\n    if (node === goal) return rebuild(parent, goal);\n    for (const [next, cost] of graph[node]) {\n      const candidate = g.get(node) + cost;\n      if (candidate >= (g.get(next) ?? Infinity)) continue;\n      parent.set(next, node); g.set(next, candidate);\n      open.push(next, candidate + h(next));\n    }\n  }\n  return null;\n}` },
    java: { label: "Java", code: `static List<Node> aStar(Node start, Node goal, Graph graph) {\n  PriorityQueue<Entry> open = new PriorityQueue<>();\n  Map<Node, Integer> g = new HashMap<>();\n  Map<Node, Node> parent = new HashMap<>();\n  g.put(start, 0); open.add(new Entry(start, heuristic(start)));\n  while (!open.isEmpty()) {\n    Node node = open.remove().node();\n    if (node.equals(goal)) return rebuild(parent, goal);\n    for (Edge edge : graph.edges(node)) {\n      int candidate = g.get(node) + edge.cost();\n      if (candidate >= g.getOrDefault(edge.to(), INF)) continue;\n      parent.put(edge.to(), node); g.put(edge.to(), candidate);\n      open.add(new Entry(edge.to(), candidate + heuristic(edge.to())));\n    }\n  }\n  return List.of();\n}` },
    cpp: { label: "C++", code: `vector<Node> aStar(Node start, Node goal, Graph& graph) {\n  priority_queue<Entry, vector<Entry>, Greater> open;\n  Map<Node, int> g;\n  Map<Node, Node> parent;\n  g[start] = 0; open.push({heuristic(start), start});\n  while (!open.empty()) {\n    Node node = open.top().node; open.pop();\n    if (node == goal) return rebuild(parent, goal);\n    for (auto edge : graph[node]) {\n      int candidate = g[node] + edge.cost;\n      if (candidate >= g.get(edge.to, INF)) continue;\n      parent[edge.to] = node; g[edge.to] = candidate;\n      open.push({candidate + heuristic(edge.to), edge.to});\n    }\n  }\n  return {};\n}` },
  },
}

// Source-line groups match the conceptual action in each lesson trace. Each
// language sample follows the same teaching structure so the same step map
// applies across JavaScript, Java, and C++.
const lineGroups: Record<string, number[][]> = {
  "dsa-binary-search": [[2,3],[4],[5],[5],[6],[7],[8],[6],[4,10]],
  "dsa-quick-sort": [[3,4],[5,6],[7,8],[5,6],[7,8],[7,8],[5,6],[7,8],[11],[12,13],[12,13],[14]],
  "dsa-merge-sort": [[1,2],[3],[4,5],[2],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[13]],
  "dsa-bfs": [[2,3],[4,5],[7],[7],[5,6,7],[7,8,9,10],[7,8,9,10],[5,6,7],[5,6,12]],
  "dsa-dijkstra": [[2,3,4],[5,6,8],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[8,9,10,11,12],[5,6,7,14]],
  "dsa-a-star": [[2,3,4,5],[6,7,9],[10,11,12,13],[10,11,12,13],[6,7,9],[10,11,12,13],[10,11,12,13],[10,11,12,13],[6,7,9],[10,11,12,13],[10,11,12,13],[7,8,16]],
}

// Empty lines separate the main phases of each algorithm without duplicating
// whitespace in the examples or changing their step-line definitions.
const blankLinesAfter: Record<string, number[]> = {
  "dsa-binary-search": [3, 9],
  "dsa-quick-sort": [2, 4, 10, 11],
  "dsa-merge-sort": [2, 5, 7, 11, 13],
  "dsa-bfs": [3, 6, 10],
  "dsa-dijkstra": [4, 7, 12, 14],
  "dsa-a-star": [5, 8, 13, 15],
}

function addReadableSpacing(lessonId: string, code: string) {
  const gaps = new Set(blankLinesAfter[lessonId] ?? [])
  return code.split("\n").flatMap((line, index) =>
    gaps.has(index + 1) ? [line, ""] : [line]
  ).join("\n")
}

function remapStepLines(lessonId: string, lines: number[]) {
  const gaps = blankLinesAfter[lessonId] ?? []
  return lines.map((line) => line + gaps.filter((gap) => gap < line).length)
}

const languageKeys: CodeLanguage[] = ["javascript", "java", "cpp"]

export function getCodeSamples(lesson: AlgorithmLesson): CodeSample[] {
  const sample = examples[lesson.id]
  const groups = lineGroups[lesson.id] ?? []
  if (!sample) return []
  return languageKeys.map((language) => ({
    language,
    label: sample[language].label,
    code: addReadableSpacing(lesson.id, sample[language].code),
    stepLines: lesson.trace.map((_, index) => remapStepLines(lesson.id, groups[index] ?? [])),
  }))
}
