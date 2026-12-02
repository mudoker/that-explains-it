import type { AlgorithmLesson } from "./types"
const lesson: AlgorithmLesson = {
  id: "dsa-a-star", name: "A* Search", shortName: "A* Search", family: "Pathfinding",
  summary: "Prioritize promising routes using f(n) = g(n) + h(n), combining known cost and estimated remaining cost.",
  origin: "Peter Hart, Nils Nilsson, and Bertram Raphael introduced A* in 1968 for heuristic search, building on earlier work on formalizing path-finding strategies.",
  originReference: { label: "Hart, Nilsson & Raphael, A Formal Basis for the Heuristic Determination of Minimum Cost Paths (1968)", href: "https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf" },
  preconditions: ["Edge costs are non-negative.", "For guaranteed optimality, heuristic h is admissible; consistency supports efficient graph search."],
  invariant: "The priority score is the best known path cost so far plus a lower-bound estimate to the goal.",
  time: "Exponential worst case; depends on heuristic", space: "O(V) or more for frontier and predecessors",
  uses: ["Grid and game pathfinding", "Robotics navigation", "Route planning with geometric heuristics"],
  caveats: ["An overestimating heuristic can make the result non-optimal.", "A weak heuristic behaves more like Dijkstra and may explore many nodes."],
  code: `// MinPriorityQueue is a binary min-heap ordered by priority.\nfunction aStar(start, goal, neighbors, h) {\n  const open = new MinPriorityQueue();\n  open.push(start, h(start));\n  const g = new Map([[start, 0]]);\n  const cameFrom = new Map();\n  while (!open.isEmpty()) {\n    const { value: current, priority: f } = open.pop();\n    if (f !== (g.get(current) ?? Infinity) + h(current)) continue;\n    if (current === goal) return reconstruct(cameFrom, goal);\n    for (const [next, cost] of neighbors(current)) {\n      const candidate = g.get(current) + cost;\n      if (candidate >= (g.get(next) ?? Infinity)) continue;\n      cameFrom.set(next, current);\n      g.set(next, candidate);\n      open.push(next, candidate + h(next));\n    }\n  }\n  return null;\n}\n\nfunction reconstruct(previous, node) {\n  const path = [node];\n  while (previous.has(node)) { node = previous.get(node); path.push(node); }\n  return path.reverse();\n}`,
  trace: [
    { title: "Initialize the open set", detail: "Start at A with g(A)=0. Use the admissible heuristic h(A)=8, so f(A)=g+h=8; every other node begins with infinite known cost." },
    { title: "Expand A", detail: "A has the lowest f-score, so remove it from the priority queue and inspect its outgoing edges A→B (4) and A→C (2)." },
    { title: "Score route to B", detail: "The route A→B costs g(B)=4. With h(B)=7, its estimated total is f(B)=11; record A as B's predecessor." },
    { title: "Score route to C", detail: "The route A→C costs g(C)=2. With h(C)=6, f(C)=8, so C is selected before B." },
    { title: "Expand C", detail: "Remove C from the queue. Its edges lead to B, D, and E; test each candidate using g(C)+edgeCost." },
    { title: "Improve B through C", detail: "A→C→B costs 2+1=3, improving B from 4 to 3. Store C as the new predecessor and reduce f(B) to 10." },
    { title: "Add D to the frontier", detail: "A→C→D costs 2+8=10. With h(D)=4, add D at f=14 and store C as its predecessor." },
    { title: "Add E to the frontier", detail: "A→C→E costs 2+10=12. With h(E)=3, add E at f=15. The lower f-score at B still wins." },
    { title: "Expand B", detail: "Remove B at f=10. Its route to D gives g(D)=3+5=8, improving D from 10 and lowering f(D) to 12." },
    { title: "Expand D", detail: "Remove D at f=12. Relax D→E to improve E to g=10 and f=13; D→F gives a first route to F with g=f=14." },
    { title: "Improve the goal route", detail: "E now has the lowest frontier score. Its edge to F gives g(F)=10+3=13, improving the earlier route of cost 14." },
    { title: "Pop the goal", detail: "F is removed from the queue with g(F)=13. Following predecessors reconstructs A→C→B→D→E→F, an optimal path because h never overestimates." },
  ], visual: "astar",
}
export default lesson
