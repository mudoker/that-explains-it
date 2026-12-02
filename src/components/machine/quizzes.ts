import type { MachineDefinition } from "@/types/machine"

export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

const QUIZZES: Record<string, QuizQuestion[]> = {
  turbofan: [
    {
      id: 1,
      question: "In a 10:1 high-bypass turbofan like the GE9X, where does ~90% of total thrust originate?",
      options: [
        "Supersonic core exhaust gas exiting the combustor.",
        "The large front fan accelerating a massive volume of cool bypass air around the core.",
        "Afterburner fuel injection in the tailpipe.",
        "High-pressure bleed air vented from the HPC.",
      ],
      correctIndex: 1,
      explanation: "Accelerating a large mass of bypass air by a small velocity increment maximizes propulsive efficiency while lowering fuel burn and noise.",
    },
    {
      id: 2,
      question: "Why does the GE9X use two concentric rotating shafts (a twin-spool design)?",
      options: [
        "So the large front fan and compact HPC can rotate at their own optimal aerodynamic RPMs.",
        "As a redundant backup shaft in case one snaps.",
        "To reverse thrust without moving cowling doors.",
        "Because carbon fan blades only spin clockwise.",
      ],
      correctIndex: 0,
      explanation: "The huge fan spins slowly (~2,700 RPM) to avoid tip shockwaves, while the compact HPC spins >10,000 RPM to achieve 42:1 OPR.",
    },
  ],
  "radial-engine": [
    {
      id: 1,
      question: "Why does a single-row four-stroke radial engine require an ODD number of cylinders (e.g., 9)?",
      options: [
        "To save crankcase forging mass.",
        "A 4-stroke cycle spans 720°; an odd count lets every second cylinder fire at an equal 80° interval.",
        "Because magnetos only emit odd pulses.",
        "To prevent oil pooling in upper cylinders.",
      ],
      correctIndex: 1,
      explanation: "Across two revolutions (720°), firing every second cylinder produces a smooth uniform 720°/9 = 80° cadence only when cylinder count is odd.",
    },
    {
      id: 2,
      question: "At 2,400 RPM with a 4-lobe cam ring, how fast and in which direction does the cam ring rotate?",
      options: [
        "2,400 RPM same direction.",
        "1,200 RPM same direction.",
        "300 RPM (1/8 speed) in the OPPOSITE direction.",
        "600 RPM (1/4 speed) in the OPPOSITE direction.",
      ],
      correctIndex: 2,
      explanation: "N_cam = -N_crank / (2 × 4) = -300 RPM. Reverse rotation at 1/8 speed actuates all 9 cylinder valves once every 720°.",
    },
  ],
  "split-air-conditioner": [
    {
      id: 1,
      question: "How can an air conditioner achieve a Coefficient of Performance (COP) greater than 1.0 (e.g. 4.1)?",
      options: [
        "It creates new energy inside the copper tubes.",
        "It uses electrical work only to pump existing thermal energy from indoors to outdoors via phase change.",
        "Its indoor blower generates electricity back to the grid.",
        "Water droplets release nuclear latent heat.",
      ],
      correctIndex: 1,
      explanation: "A heat pump does not convert electricity directly into cooling; 1 kW of compressor work moves 3–4 kW of existing thermal energy via refrigerant evaporation/condensation.",
    },
    {
      id: 2,
      question: "Why does water drip out of the indoor unit's condensate drain tube on humid days?",
      options: [
        "Refrigerant is leaking out of the evaporator.",
        "Warm humid room air drops below its dew point against the cold (~5°C) evaporator fins, condensing water vapor.",
        "Outdoor rainwater flows inward through the copper pipe.",
        "The cross-flow blower sprays mist to cool the coil.",
      ],
      correctIndex: 1,
      explanation: "Cold evaporator fins cool humid air below saturation, extracting latent heat as liquid water droplets that collect in the drain pan.",
    },
  ],
  "a-star-pathfinding": [
    {
      id: 1,
      question: "What condition guarantees that A* finds the provably shortest path?",
      options: [
        "Setting heuristic weight w = 10.",
        "Using an admissible heuristic h(n) ≤ h*(n) that never overestimates true remaining cost.",
        "Exploring nodes in random LIFO order.",
        "Ignoring accumulated path cost g(n).",
      ],
      correctIndex: 1,
      explanation: "An admissible heuristic ensures no optimal path is pruned prematurely before the goal node is popped from the min-heap.",
    },
  ],
  "quicksort-partition": [
    {
      id: 1,
      question: "When does standard QuickSort degrade from O(n log n) to O(n²) worst-case time?",
      options: [
        "When the input array is randomly shuffled.",
        "When every chosen pivot is the smallest or largest element (e.g. sorted input with naive last-element pivot).",
        "When the array has an even number of elements.",
        "When using median-of-three pivot selection.",
      ],
      correctIndex: 1,
      explanation: "Degenerate (n-1, 0) splits turn the recursion tree into a linear chain of depth n, requiring n(n-1)/2 comparisons.",
    },
  ],
  "dijkstra-graph": [
    {
      id: 1,
      question: "Why does Dijkstra's greedy algorithm fail when a graph contains negative edge weights?",
      options: [
        "Binary heaps cannot store negative integers.",
        "A settled vertex's distance could later be reduced by a negative edge, violating the greedy monotonicity invariant.",
        "Negative edges cause division by zero.",
        "It only supports trees without cycles.",
      ],
      correctIndex: 1,
      explanation: "Dijkstra assumes once a node is popped with minimum distance, no future path can lower it—negative weights break this guarantee.",
    },
  ],
}

export function getMachineQuiz(machine: MachineDefinition): QuizQuestion[] {
  return QUIZZES[machine.id] ?? QUIZZES["turbofan"]
}
