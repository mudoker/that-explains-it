import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-bfs", name: "Breadth-First Search", shortName: "BFS", family: "Graph",
  summary: "Explore a graph in layers with a first-in, first-out queue.",
  origin: "Edward F. Moore described a breadth-first method in 1957 for finding a shortest route through a maze. The queue-based traversal later became a standard way to explore unweighted graphs by distance layers.",
  originReference: { label: "Moore, The Shortest Path Through a Maze (1959)", href: "https://cir.nii.ac.jp/crid/1570854174823707776?lang=en" },
  preconditions: ["Graph is represented by neighbors or edges.", "For shortest paths, edges must have equal cost."],
  invariant: "When a vertex is first discovered, its distance in edges from the start is minimal.",
  time: "O(V + E)", space: "O(V)",
  uses: ["Shortest path in unweighted graphs", "Connected components", "Level-order traversal and broadcast reachability"],
  caveats: ["BFS minimizes number of edges, not total weight; use Dijkstra when edge costs differ.", "The queue and visited set can grow to O(V) on wide graphs."],
  code: `function bfs(graph, start) {\n  const queue = [start];\n  let head = 0; // avoids shifting the entire array\n  const seen = new Set([start]);\n  const order = [];\n  while (head < queue.length) {\n    const node = queue[head++];\n    order.push(node);\n    for (const next of graph[node]) {\n      if (seen.has(next)) continue;\n      seen.add(next);\n      queue.push(next);\n    }\n  }\n  return order;\n}`,
  trace: [
    { title: "Initialize the queue", detail: "Mark start node A as seen before enqueueing it. Queue=[A]; this prevents a later edge from enqueueing A again." },
    { title: "Dequeue A", detail: "Remove the oldest node, A, and append it to the visit order. Its neighbors are B and C." },
    { title: "Discover B", detail: "B has not been seen, so mark it immediately and enqueue it. Queue=[B]. Mark-on-enqueue prevents duplicates." },
    { title: "Discover C", detail: "C is also unseen. Mark and enqueue it after B, giving Queue=[B,C]. FIFO order preserves distance layers." },
    { title: "Dequeue B", detail: "Visit B next. Its neighbors A and C are already seen; D is new, so enqueue D. Queue=[C,D]." },
    { title: "Dequeue C", detail: "Visit C. A and B are already seen. D is already queued, so only E is added. Queue=[D,E]." },
    { title: "Dequeue D", detail: "Visit D. Its known neighbors are skipped; F is newly discovered and added. Queue=[E,F]." },
    { title: "Dequeue E", detail: "Visit E. All adjacent nodes are already marked, so the queue remains [F]." },
    { title: "Finish at F", detail: "Visit F and empty the queue. The breadth-first order is A, B, C, D, E, F; layers are {A}, {B,C}, {D,E}, {F}." },
  ], visual: "bfs",
}
export default lesson
