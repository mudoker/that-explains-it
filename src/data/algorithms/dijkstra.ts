import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-dijkstra", name: "Dijkstra’s Algorithm", shortName: "Dijkstra", family: "Graph",
  summary: "Find shortest paths from one source when every edge weight is non-negative.",
  origin: "Edsger W. Dijkstra devised the algorithm in 1956 and published it in 1959 as a solution to a shortest-path problem in a small railway network.",
  originReference: { label: "Dijkstra, A Note on Two Problems in Connexion with Graphs (1959)", href: "https://www.cs.yale.edu/homes/lans/readings/routing/dijkstra-routing-1959.pdf" },
  preconditions: ["All edge weights are non-negative.", "A min-priority queue selects the smallest tentative distance."],
  invariant: "The unsettled vertex with smallest tentative distance has its final shortest distance when settled.",
  time: "O((V + E) log V) with a binary heap", space: "O(V + E)",
  uses: ["Road and rail routing", "Network routing protocols", "Shortest paths in weighted maps"],
  caveats: ["Negative edge weights break the settle-once guarantee; use Bellman–Ford when negatives are allowed.", "A binary heap implementation needs stale queue entries skipped when a better distance was found later."],
  code: `// MinPriorityQueue is a binary min-heap ordered by priority.\nfunction dijkstra(graph, start) {\n  const dist = Object.fromEntries(Object.keys(graph).map(v => [v, Infinity]));\n  dist[start] = 0;\n  const queue = new MinPriorityQueue();\n  queue.push(start, 0);\n  while (!queue.isEmpty()) {\n    const { value: u, priority: cost } = queue.pop();\n    if (cost !== dist[u]) continue; // ignore an outdated heap entry\n    for (const [v, weight] of graph[u]) {\n      const next = cost + weight;\n      if (next < dist[v]) {\n        dist[v] = next;\n        queue.push(v, next);\n      }\n    }\n  }\n  return dist;\n}`,
  trace: [
    { title: "Initialize distances", detail: "Set dist(A)=0 and all other nodes to infinity. Push A into the min-heap with priority 0." },
    { title: "Settle A", detail: "A is the lowest-cost unsettled node. Relax A→B (4) and A→C (2), setting dist(B)=4 and dist(C)=2." },
    { title: "Settle C", detail: "C has the smallest tentative cost, 2. Relax C→B (1), improving B from 4 to 3; set D=10 and E=12." },
    { title: "Settle B", detail: "B now has the lowest cost, 3. Its edge to D gives 3+5=8, improving D from 10 to 8." },
    { title: "Settle D", detail: "D settles at 8. Relax D→E (2), improving E from 12 to 10, and D→F (6), setting F=14." },
    { title: "Settle E", detail: "E settles at 10. Its edge to F gives 10+3=13, improving F from 14 to 13." },
    { title: "Settle F and stop", detail: "F is removed with distance 13. Its shortest route is A→C→B→D→E→F; no unsettled node can improve it." },
  ], visual: "dijkstra",
}
export default lesson
