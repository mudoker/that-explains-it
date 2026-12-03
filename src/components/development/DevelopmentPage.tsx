import * as React from "react"
import {
  Activity,
  BarChart3,
  FileCode2,
  GitBranch,
  GitCommitHorizontal,
  Layers,
  Network,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import { REPO_TELEMETRY, type RepoCommit } from "virtual:repo-telemetry"
import { MACHINES } from "@/data/machines"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { playMechanicalClick } from "@/lib/audio"

const COMMIT_TYPE_META: Record<
  RepoCommit["type"],
  { label: string; color: string; badgeClass: string }
> = {
  feat: {
    label: "feat",
    color: "#10b981",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  docs: {
    label: "docs",
    color: "#3b82f6",
    badgeClass:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  chore: {
    label: "chore",
    color: "#f59e0b",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  refactor: {
    label: "refactor",
    color: "#8b5cf6",
    badgeClass:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  },
  style: {
    label: "style",
    color: "#ec4899",
    badgeClass:
      "border-pink-500/30 bg-pink-500/10 text-pink-700 dark:text-pink-400",
  },
  fix: {
    label: "fix",
    color: "#ef4444",
    badgeClass:
      "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400",
  },
  other: {
    label: "other",
    color: "#64748b",
    badgeClass: "border-border bg-muted text-muted-foreground",
  },
}

const velocityChartConfig: ChartConfig = {
  commits: {
    label: "Commits",
    color: "#2563eb",
  },
  files: {
    label: "Files Touched",
    color: "#8b5cf6",
  },
  insertions: {
    label: "Insertions (+)",
    color: "#10b981",
  },
  deletions: {
    label: "Deletions (-)",
    color: "#f43f5e",
  },
}

interface ArchNodeInfo {
  id: string
  title: string
  subtitle: string
  layer: string
  detail: string
  metrics: string
}

const ARCH_NODES: ArchNodeInfo[] = [
  {
    id: "sidebar",
    title: "Nested Sidebar",
    subtitle: "Collapsible Domain Tree",
    layer: "Navigation Shell",
    detail:
      "Grouped shadcn Sidebar with collapsible domain folders, sub-navigation rails, keyboard command palette (⌘K), and icon-rail collapse mode.",
    metrics: "4 Domains · 8 Simulations",
  },
  {
    id: "telemetry",
    title: "Vite Repo Telemetry",
    subtitle: "virtual:repo-telemetry",
    layer: "Build Plugin",
    detail:
      "Collects real Git commits, diff stats, active branch, skill directories, and standalone HTML artifacts at dev/build time with safe fallbacks.",
    metrics: `${REPO_TELEMETRY.totalCommitCount} Commits Indexed`,
  },
  {
    id: "solver",
    title: "RK4 Physics Engine",
    subtitle: "Analytic & Kinematic Solvers",
    layer: "Compute Core",
    detail:
      "Evaluates governing equations in real time — Brayton cycles, Navier-Stokes head rise, epicyclic gear ratios, Transformer attention FLOPs, and Raft quorum latency.",
    metrics: `${MACHINES.reduce((acc, m) => acc + m.equations.length, 0)} Governing Equations`,
  },
  {
    id: "stage3d",
    title: "Three.js 3D Stage",
    subtitle: "Solid, Cutaway, Exploded, X-Ray",
    layer: "WebGL Viewport",
    detail:
      "Interactive cel-shaded & dark-ink isometric WebGL canvas synchronized with scrubbing angles, part highlighting, and failure/stress chaos modes.",
    metrics: `${MACHINES.reduce((acc, m) => acc + m.parts.length, 0)} Modeled Sub-Assemblies`,
  },
  {
    id: "folio",
    title: "Textbook Folio",
    subtitle: "Derivations, Plates & Quizzes",
    layer: "Pedagogy Layer",
    detail:
      "Synchronized right-hand reference manual with P-V thermodynamic diagrams, 720° firing cadence matrices, metallurgical BOM specs, and self-test quizzes.",
    metrics: "6 Interactive Tabs · Live Scrub",
  },
]

export function DevelopmentPage() {
  const [chartMetricMode, setChartMetricMode] = React.useState<"velocity" | "churn">(
    "velocity"
  )
  const [commitFilter, setCommitFilter] = React.useState<"all" | RepoCommit["type"]>(
    "all"
  )
  const [commitSearch, setCommitSearch] = React.useState("")
  const [showAllCommits, setShowAllCommits] = React.useState(false)
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>("telemetry")

  const commits = REPO_TELEMETRY.commits

  const devStats = React.useMemo(() => {
    const totalInsertions = commits.reduce((sum, c) => sum + c.insertions, 0)
    const totalDeletions = commits.reduce((sum, c) => sum + c.deletions, 0)
    const totalFilesTouched = commits.reduce((sum, c) => sum + c.filesChanged, 0)
    const conventionalCount = commits.filter((c) => c.type !== "other").length
    const conventionalRate =
      commits.length > 0 ? Math.round((conventionalCount / commits.length) * 100) : 100
    const featCount = commits.filter((c) => c.type === "feat").length
    const docsCount = commits.filter((c) => c.type === "docs").length

    return {
      totalInsertions,
      totalDeletions,
      totalFilesTouched,
      conventionalRate,
      featCount,
      docsCount,
    }
  }, [commits])

  const dailySeries = React.useMemo(() => {
    const byDate = new Map<
      string,
      {
        date: string
        label: string
        commits: number
        files: number
        insertions: number
        deletions: number
      }
    >()

    for (const commit of commits) {
      const key = commit.date || "Unknown"
      const existing = byDate.get(key)
      if (existing) {
        existing.commits += 1
        existing.files += commit.filesChanged
        existing.insertions += commit.insertions
        existing.deletions += commit.deletions
      } else {
        byDate.set(key, {
          date: key,
          label: key.length >= 10 ? key.slice(5) : key,
          commits: 1,
          files: commit.filesChanged,
          insertions: commit.insertions,
          deletions: commit.deletions,
        })
      }
    }

    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
  }, [commits])

  const commitTypeSeries = React.useMemo(() => {
    const counts = new Map<RepoCommit["type"], number>()
    for (const c of commits) {
      counts.set(c.type, (counts.get(c.type) ?? 0) + 1)
    }

    return Array.from(counts.entries())
      .map(([type, count]) => ({
        type,
        name: COMMIT_TYPE_META[type].label,
        count,
        fill: COMMIT_TYPE_META[type].color,
      }))
      .sort((a, b) => b.count - a.count)
  }, [commits])

  const commitTypeChartConfig = React.useMemo(() => {
    const cfg: ChartConfig = {}
    for (const item of commitTypeSeries) {
      cfg[item.type] = {
        label: item.name,
        color: item.fill,
      }
    }
    return cfg
  }, [commitTypeSeries])

  const availableTypes = React.useMemo(() => {
    const set = new Set<RepoCommit["type"]>(commits.map((c) => c.type))
    return Array.from(set)
  }, [commits])

  const filteredCommits = React.useMemo(() => {
    const q = commitSearch.trim().toLowerCase()
    return commits.filter((c) => {
      const matchesType = commitFilter === "all" || c.type === commitFilter
      const matchesQuery =
        !q ||
        c.subject.toLowerCase().includes(q) ||
        c.shortHash.toLowerCase().includes(q) ||
        c.scope.toLowerCase().includes(q) ||
        c.author.toLowerCase().includes(q)
      return matchesType && matchesQuery
    })
  }, [commits, commitFilter, commitSearch])

  const visibleCommits = showAllCommits
    ? filteredCommits
    : filteredCommits.slice(0, 12)

  const selectedNode =
    ARCH_NODES.find((n) => n.id === selectedNodeId) ?? ARCH_NODES[0]

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      {/* =====================================================================
          SECTION 1: REPOSITORY & BUILD SUMMARY
          ===================================================================== */}
      <section
        id="dev-section-summary"
        className="scroll-mt-20 space-y-5"
        aria-label="Development Telemetry Summary"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1.5 font-mono text-[10px]">
                <GitBranch className="size-3 text-primary" />
                <span>{REPO_TELEMETRY.branch}</span>
              </Badge>
              <Badge variant="secondary" className="gap-1.5 font-mono text-[10px]">
                <Terminal className="size-3" />
                <span>virtual:repo-telemetry</span>
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Development Telemetry
            </h1>
            <p className="text-sm text-muted-foreground">
              Git commit velocity, code churn metrics, repository architecture diagrams, and skill build pipelines.
            </p>
          </div>

          <Badge variant="outline" className="w-fit font-mono text-[11px]">
            HEAD: {commits[0]?.shortHash ?? "N/A"} · {commits[0]?.date ?? "local"}
          </Badge>
        </div>

        {/* Repository KPI Grid */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Commits
              </CardTitle>
              <GitCommitHorizontal className="size-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {REPO_TELEMETRY.totalCommitCount}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono text-foreground">{commits.length}</span> indexed ·{" "}
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {devStats.conventionalRate}%
                </span>{" "}
                conventional
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Recent Code Churn
              </CardTitle>
              <FileCode2 className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                +{devStats.totalInsertions.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  -{devStats.totalDeletions.toLocaleString()}
                </span>{" "}
                deletions across{" "}
                <span className="font-mono text-foreground">
                  {devStats.totalFilesTouched}
                </span>{" "}
                file edits
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Skills &amp; Kit Modules
              </CardTitle>
              <Layers className="size-4 text-violet-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {REPO_TELEMETRY.skillNames.length}{" "}
                <span className="text-sm font-normal text-muted-foreground">skills</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono text-foreground">
                  {REPO_TELEMETRY.exampleFiles.length}
                </span>{" "}
                standalone HTML builds
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                UI Component Library
              </CardTitle>
              <Sparkles className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {REPO_TELEMETRY.uiComponentCount}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                shadcn primitives · React 19 · Vite 8
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Repository Hygiene Summary */}
        <Card className="border-border/80">
          <CardContent className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Conventional Commit Discipline</span>
                <span className="font-mono font-semibold tabular-nums">
                  {devStats.conventionalRate}%
                </span>
              </div>
              <Progress value={devStats.conventionalRate} className="h-2" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Feature vs Docs Ratio</span>
                <span className="font-mono font-semibold tabular-nums">
                  {devStats.featCount} feat · {devStats.docsCount} docs
                </span>
              </div>
              <Progress
                value={
                  commits.length > 0
                    ? Math.round((devStats.featCount / commits.length) * 100)
                    : 0
                }
                className="h-2"
              />
            </div>

            <div className="rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              Latest commit{" "}
              <span className="font-mono font-semibold text-foreground">
                {commits[0]?.shortHash ?? "HEAD"}
              </span>
              :{" "}
              <span className="text-foreground">
                {commits[0]?.subject ?? "Workspace initialized"}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          SECTION 2: VELOCITY & CODE CHURN CHARTS
          ===================================================================== */}
      <section
        id="dev-section-charts"
        className="scroll-mt-20 grid grid-cols-1 gap-4 lg:grid-cols-12"
        aria-label="Commit Velocity and Breakdown Charts"
      >
        {/* Chart 1: Commit Velocity & Code Churn */}
        <Card className="border-border/80 lg:col-span-8">
          <CardHeader className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Activity className="size-4 text-primary" />
                <span>Repository Velocity &amp; Code Churn</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Daily commit cadence, files touched, and diff line volume from git history.
              </CardDescription>
            </div>
            <div className="inline-flex rounded-lg border border-border/80 bg-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => {
                  playMechanicalClick()
                  setChartMetricMode("velocity")
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartMetricMode === "velocity"
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Commits &amp; Files
              </button>
              <button
                type="button"
                onClick={() => {
                  playMechanicalClick()
                  setChartMetricMode("churn")
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartMetricMode === "churn"
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Lines (+/-)
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <ChartContainer
              config={velocityChartConfig}
              className="aspect-auto h-[250px] w-full"
            >
              {chartMetricMode === "velocity" ? (
                <AreaChart
                  data={dailySeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="devFillCommits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-commits)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-commits)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="devFillFiles" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-files)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--color-files)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis tickLine={false} axisLine={false} width={34} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area
                    type="monotone"
                    dataKey="files"
                    stroke="var(--color-files)"
                    fill="url(#devFillFiles)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="commits"
                    stroke="var(--color-commits)"
                    fill="url(#devFillCommits)"
                    strokeWidth={2}
                  />
                </AreaChart>
              ) : (
                <BarChart
                  data={dailySeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis tickLine={false} axisLine={false} width={44} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    dataKey="insertions"
                    fill="var(--color-insertions)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="deletions"
                    fill="var(--color-deletions)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Chart 2: Conventional Commit Type Breakdown */}
        <Card className="border-border/80 lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <BarChart3 className="size-4 text-primary" />
              <span>Commit Breakdown</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Distribution by Conventional Commit type.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-1">
            <ChartContainer
              config={commitTypeChartConfig}
              className="aspect-auto h-[190px] w-full"
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey="type" hideLabel />}
                />
                <Pie
                  data={commitTypeSeries}
                  dataKey="count"
                  nameKey="type"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {commitTypeSeries.map((entry) => (
                    <Cell key={entry.type} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="mt-2 grid w-full grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {commitTypeSeries.map((entry) => (
                <div
                  key={entry.type}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span
                      className="size-2 shrink-0 rounded-[2px]"
                      style={{ backgroundColor: entry.fill }}
                    />
                    <span className="font-mono text-[11px]">{entry.name}</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-muted-foreground">
                    {entry.count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          SECTION 3: TECHNICAL ARCHITECTURE & SKILL BUILD PIPELINE
          ===================================================================== */}
      <section
        id="dev-section-architecture"
        className="scroll-mt-20"
        aria-label="Architecture and Skill Pipeline Diagrams"
      >
        <Card className="overflow-hidden border-border/80">
          <CardHeader className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Network className="size-4 text-primary" />
                <span>Technical Architecture &amp; Skill Pipeline</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Inspect the React/Vite/Three.js architecture and how domain skills synthesize into the studio and standalone HTML kits.
              </CardDescription>
            </div>
            <Badge variant="outline" className="w-fit font-mono text-[10px]">
              Interactive SVG · Click Nodes
            </Badge>
          </CardHeader>

          <CardContent className="pt-0">
            <Tabs defaultValue="architecture" className="w-full">
              <TabsList className="mb-4 grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="architecture" className="gap-1.5 text-xs">
                  <Layers className="size-3.5" />
                  <span>Runtime Architecture</span>
                </TabsTrigger>
                <TabsTrigger value="ecosystem" className="gap-1.5 text-xs">
                  <GitBranch className="size-3.5" />
                  <span>Skill Build Pipeline</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="architecture" className="space-y-4">
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
                  <svg
                    viewBox="0 0 900 250"
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Application runtime architecture diagram"
                  >
                    <defs>
                      <marker
                        id="dev-arch-arrow"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path
                          d="M 0 1 L 10 5 L 0 9 z"
                          className="fill-muted-foreground/70"
                        />
                      </marker>
                      <pattern
                        id="dev-arch-grid"
                        width="24"
                        height="24"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle
                          cx="1"
                          cy="1"
                          r="0.8"
                          className="fill-muted-foreground/20"
                        />
                      </pattern>
                    </defs>

                    <rect width="900" height="250" rx="10" fill="url(#dev-arch-grid)" />

                    <path
                      d="M 185 125 L 255 72"
                      fill="none"
                      strokeWidth="1.75"
                      strokeDasharray="5 4"
                      markerEnd="url(#dev-arch-arrow)"
                      className="stroke-muted-foreground/60"
                    />
                    <path
                      d="M 185 125 L 255 178"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-arch-arrow)"
                      className="stroke-primary/70"
                    />
                    <path
                      d="M 435 178 L 505 125"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-arch-arrow)"
                      className="stroke-primary/70"
                    />
                    <path
                      d="M 435 72 L 505 125"
                      fill="none"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      markerEnd="url(#dev-arch-arrow)"
                      className="stroke-muted-foreground/50"
                    />
                    <path
                      d="M 685 125 L 725 125"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-arch-arrow)"
                      className="stroke-primary/70"
                    />

                    {/* Node 1 */}
                    <g
                      transform="translate(20, 88)"
                      className="cursor-pointer"
                      onClick={() => {
                        playMechanicalClick()
                        setSelectedNodeId("sidebar")
                      }}
                    >
                      <rect
                        width="165"
                        height="74"
                        rx="10"
                        className={`transition-colors ${
                          selectedNodeId === "sidebar"
                            ? "fill-primary/12 stroke-primary"
                            : "fill-card stroke-border hover:stroke-primary/60"
                        }`}
                        strokeWidth={selectedNodeId === "sidebar" ? 2 : 1.25}
                      />
                      <text
                        x="14"
                        y="24"
                        className="fill-muted-foreground font-mono text-[9px] uppercase"
                      >
                        01 · SHELL
                      </text>
                      <text
                        x="14"
                        y="45"
                        className="fill-foreground text-[13px] font-semibold"
                      >
                        Nested Sidebar
                      </text>
                      <text
                        x="14"
                        y="61"
                        className="fill-muted-foreground font-mono text-[10px]"
                      >
                        History Router · ⌘K
                      </text>
                    </g>

                    {/* Node 2 */}
                    <g
                      transform="translate(260, 34)"
                      className="cursor-pointer"
                      onClick={() => {
                        playMechanicalClick()
                        setSelectedNodeId("telemetry")
                      }}
                    >
                      <rect
                        width="175"
                        height="74"
                        rx="10"
                        className={`transition-colors ${
                          selectedNodeId === "telemetry"
                            ? "fill-primary/12 stroke-primary"
                            : "fill-card stroke-border hover:stroke-primary/60"
                        }`}
                        strokeWidth={selectedNodeId === "telemetry" ? 2 : 1.25}
                      />
                      <text
                        x="14"
                        y="24"
                        className="fill-muted-foreground font-mono text-[9px] uppercase"
                      >
                        02 · VITE PLUGIN
                      </text>
                      <text
                        x="14"
                        y="45"
                        className="fill-foreground text-[13px] font-semibold"
                      >
                        Repo Telemetry
                      </text>
                      <text
                        x="14"
                        y="61"
                        className="fill-muted-foreground font-mono text-[10px]"
                      >
                        {REPO_TELEMETRY.totalCommitCount} Commits · Skills
                      </text>
                    </g>

                    {/* Node 3 */}
                    <g
                      transform="translate(260, 142)"
                      className="cursor-pointer"
                      onClick={() => {
                        playMechanicalClick()
                        setSelectedNodeId("solver")
                      }}
                    >
                      <rect
                        width="175"
                        height="74"
                        rx="10"
                        className={`transition-colors ${
                          selectedNodeId === "solver"
                            ? "fill-amber-500/15 stroke-amber-500"
                            : "fill-card stroke-border hover:stroke-amber-500/70"
                        }`}
                        strokeWidth={selectedNodeId === "solver" ? 2 : 1.25}
                      />
                      <text
                        x="14"
                        y="24"
                        className="fill-amber-600 font-mono text-[9px] uppercase dark:fill-amber-400"
                      >
                        03 · SOLVER CORE
                      </text>
                      <text
                        x="14"
                        y="45"
                        className="fill-foreground text-[13px] font-semibold"
                      >
                        RK4 Math Engine
                      </text>
                      <text
                        x="14"
                        y="61"
                        className="fill-muted-foreground font-mono text-[10px]"
                      >
                        60 Hz State Loop
                      </text>
                    </g>

                    {/* Node 4 */}
                    <g
                      transform="translate(510, 88)"
                      className="cursor-pointer"
                      onClick={() => {
                        playMechanicalClick()
                        setSelectedNodeId("stage3d")
                      }}
                    >
                      <rect
                        width="175"
                        height="74"
                        rx="10"
                        className={`transition-colors ${
                          selectedNodeId === "stage3d"
                            ? "fill-emerald-500/15 stroke-emerald-500"
                            : "fill-card stroke-border hover:stroke-emerald-500/70"
                        }`}
                        strokeWidth={selectedNodeId === "stage3d" ? 2 : 1.25}
                      />
                      <text
                        x="14"
                        y="24"
                        className="fill-emerald-600 font-mono text-[9px] uppercase dark:fill-emerald-400"
                      >
                        04 · WEBGL 2.0
                      </text>
                      <text
                        x="14"
                        y="45"
                        className="fill-foreground text-[13px] font-semibold"
                      >
                        Three.js 3D Stage
                      </text>
                      <text
                        x="14"
                        y="61"
                        className="fill-muted-foreground font-mono text-[10px]"
                      >
                        Cutaway · Exploded
                      </text>
                    </g>

                    {/* Node 5 */}
                    <g
                      transform="translate(730, 88)"
                      className="cursor-pointer"
                      onClick={() => {
                        playMechanicalClick()
                        setSelectedNodeId("folio")
                      }}
                    >
                      <rect
                        width="150"
                        height="74"
                        rx="10"
                        className={`transition-colors ${
                          selectedNodeId === "folio"
                            ? "fill-violet-500/15 stroke-violet-500"
                            : "fill-card stroke-border hover:stroke-violet-500/70"
                        }`}
                        strokeWidth={selectedNodeId === "folio" ? 2 : 1.25}
                      />
                      <text
                        x="14"
                        y="24"
                        className="fill-violet-600 font-mono text-[9px] uppercase dark:fill-violet-400"
                      >
                        05 · PEDAGOGY
                      </text>
                      <text
                        x="14"
                        y="45"
                        className="fill-foreground text-[13px] font-semibold"
                      >
                        Textbook Folio
                      </text>
                      <text
                        x="14"
                        y="61"
                        className="fill-muted-foreground font-mono text-[10px]"
                      >
                        P-V · Quiz · BOM
                      </text>
                    </g>
                  </svg>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-card p-3.5 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {selectedNode.layer}
                      </Badge>
                      <span className="text-sm font-semibold">{selectedNode.title}</span>
                      <span className="text-xs text-muted-foreground">
                        · {selectedNode.subtitle}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {selectedNode.detail}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
                    {selectedNode.metrics}
                  </Badge>
                </div>
              </TabsContent>

              <TabsContent value="ecosystem" className="space-y-4">
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
                  <svg
                    viewBox="0 0 900 220"
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Repository skill and build pipeline diagram"
                  >
                    <defs>
                      <marker
                        id="dev-eco-arrow"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path
                          d="M 0 1 L 10 5 L 0 9 z"
                          className="fill-muted-foreground/70"
                        />
                      </marker>
                    </defs>

                    <rect
                      x="20"
                      y="20"
                      width="255"
                      height="180"
                      rx="12"
                      className="fill-card stroke-border"
                      strokeWidth="1.25"
                    />
                    <text
                      x="36"
                      y="44"
                      className="fill-muted-foreground font-mono text-[10px] uppercase"
                    >
                      DOMAIN SKILLS ({REPO_TELEMETRY.skillNames.length})
                    </text>
                    {REPO_TELEMETRY.skillNames.slice(0, 6).map((skill, idx) => (
                      <g key={skill} transform={`translate(36, ${58 + idx * 22})`}>
                        <rect width="223" height="18" rx="4" className="fill-muted/70" />
                        <text
                          x="8"
                          y="12.5"
                          className="fill-foreground font-mono text-[10px]"
                        >
                          skills/{skill}
                        </text>
                      </g>
                    ))}

                    <path
                      d="M 275 110 L 340 110"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-eco-arrow)"
                      className="stroke-primary/70"
                    />

                    <rect
                      x="345"
                      y="36"
                      width="220"
                      height="148"
                      rx="12"
                      className="fill-primary/8 stroke-primary/60"
                      strokeWidth="1.5"
                    />
                    <text
                      x="361"
                      y="60"
                      className="fill-primary font-mono text-[10px] font-semibold uppercase"
                    >
                      SYNTHESIS RUNTIME
                    </text>
                    <text
                      x="361"
                      y="86"
                      className="fill-foreground text-[13px] font-semibold"
                    >
                      Web Studio + HTML Kit
                    </text>
                    <text
                      x="361"
                      y="108"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      • kit/system-kit.js &amp; template
                    </text>
                    <text
                      x="361"
                      y="126"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      • Three.js PBR + Ligne Claire
                    </text>
                    <text
                      x="361"
                      y="144"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      • Discrete RK4 &amp; Chaos Modes
                    </text>
                    <text
                      x="361"
                      y="162"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      • Vite Repo Telemetry Module
                    </text>

                    <path
                      d="M 565 86 L 635 64"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-eco-arrow)"
                      className="stroke-emerald-500/80"
                    />
                    <path
                      d="M 565 134 L 635 156"
                      fill="none"
                      strokeWidth="1.75"
                      markerEnd="url(#dev-eco-arrow)"
                      className="stroke-amber-500/80"
                    />

                    <rect
                      x="640"
                      y="24"
                      width="240"
                      height="78"
                      rx="12"
                      className="fill-card stroke-emerald-500/60"
                      strokeWidth="1.5"
                    />
                    <text
                      x="656"
                      y="46"
                      className="fill-emerald-600 font-mono text-[10px] uppercase dark:fill-emerald-400"
                    >
                      INTERACTIVE APP
                    </text>
                    <text
                      x="656"
                      y="66"
                      className="fill-foreground text-[13px] font-semibold"
                    >
                      Dashboard &amp; 3D Stage
                    </text>
                    <text
                      x="656"
                      y="84"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      {MACHINES.length} Live Mechanisms · 3 Themes
                    </text>

                    <rect
                      x="640"
                      y="118"
                      width="240"
                      height="78"
                      rx="12"
                      className="fill-card stroke-amber-500/60"
                      strokeWidth="1.5"
                    />
                    <text
                      x="656"
                      y="140"
                      className="fill-amber-600 font-mono text-[10px] uppercase dark:fill-amber-400"
                    >
                      STANDALONE EXPLAINERS ({REPO_TELEMETRY.exampleFiles.length})
                    </text>
                    <text
                      x="656"
                      y="160"
                      className="fill-foreground text-[13px] font-semibold"
                    >
                      Single-File HTML Builds
                    </text>
                    <text
                      x="656"
                      y="178"
                      className="fill-muted-foreground font-mono text-[10px]"
                    >
                      {REPO_TELEMETRY.exampleFiles.slice(0, 2).join(" · ") ||
                        "examples/*.html"}
                    </text>
                  </svg>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="size-3.5 text-primary" />
                  <span>Registered repository skills:</span>
                  {REPO_TELEMETRY.skillNames.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="font-mono text-[10px]"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          SECTION 4: LIVE COMMIT HISTORY TABLE
          ===================================================================== */}
      <section
        id="dev-section-commits"
        className="scroll-mt-20"
        aria-label="Repository Commits"
      >
        <Card className="border-border/80">
          <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <GitCommitHorizontal className="size-4 text-primary" />
                <span>Repository Commit History</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Live commit log from <span className="font-mono">{REPO_TELEMETRY.branch}</span>{" "}
                with diff stats and Conventional Commit filters.
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={commitSearch}
                onChange={(e) => setCommitSearch(e.target.value)}
                placeholder="Filter hash, scope, message…"
                className="h-8 pl-8 text-xs"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-0">
            <div className="flex flex-wrap [flex-wrap:balance] items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={commitFilter === "all" ? "default" : "outline"}
                className="h-7 px-2.5 font-mono text-[11px]"
                onClick={() => setCommitFilter("all")}
              >
                all ({commits.length})
              </Button>
              {availableTypes.map((type) => {
                const count = commits.filter((c) => c.type === type).length
                return (
                  <Button
                    key={type}
                    type="button"
                    size="sm"
                    variant={commitFilter === type ? "default" : "outline"}
                    className="h-7 px-2.5 font-mono text-[11px]"
                    onClick={() => setCommitFilter(type)}
                  >
                    {type} ({count})
                  </Button>
                )
              })}
            </div>

            <div className="overflow-x-auto rounded-lg border border-border/70">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-muted/50 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr className="border-b border-border/70">
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Hash
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Type
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Commit Message
                    </th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell">
                      Date
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Diff
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {visibleCommits.map((commit) => {
                    const meta = COMMIT_TYPE_META[commit.type]
                    return (
                      <tr
                        key={commit.hash}
                        className="transition-colors hover:bg-muted/35"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted-foreground">
                          <span className="rounded border border-border/70 bg-muted/40 px-1.5 py-0.5 text-foreground">
                            {commit.shortHash}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <Badge
                            variant="outline"
                            className={`font-mono text-[10px] ${meta.badgeClass}`}
                          >
                            {commit.type}
                          </Badge>
                        </td>
                        <td className="min-w-[220px] px-3 py-2.5">
                          <div className="font-medium text-foreground">
                            {commit.subject}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
                            <span>{commit.author}</span>
                            <span>·</span>
                            <span>{commit.filesChanged} files</span>
                            <span className="md:hidden">· {commit.date}</span>
                          </div>
                        </td>
                        <td className="hidden whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted-foreground md:table-cell">
                          {commit.date}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[11px] tabular-nums">
                          <span className="text-emerald-600 dark:text-emerald-400">
                            +{commit.insertions}
                          </span>{" "}
                          <span className="text-rose-600 dark:text-rose-400">
                            -{commit.deletions}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                  {visibleCommits.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-xs text-muted-foreground"
                      >
                        No commits matched your current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredCommits.length > 12 && (
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-[11px] text-muted-foreground">
                  Showing {visibleCommits.length} of {filteredCommits.length} commits
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setShowAllCommits((prev) => !prev)}
                >
                  {showAllCommits
                    ? "Show Recent 12"
                    : `Show All ${filteredCommits.length} Commits`}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
