import * as React from "react"
import {
  Activity,
  BarChart3,
  FileCode2,
  GitBranch,
  GitCommitHorizontal,
  Layers,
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
import { computeDevMetrics } from "@/data/dev-metrics"
import { KpiMetricCard } from "@/components/ui/kpi-metric-card"
import { DevArchitectureDiagrams } from "./DevArchitectureDiagrams"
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

export function DevelopmentPage() {
  const [chartMetricMode, setChartMetricMode] = React.useState<"velocity" | "churn">(
    "velocity"
  )
  const [commitFilter, setCommitFilter] = React.useState<"all" | RepoCommit["type"]>(
    "all"
  )
  const [commitSearch, setCommitSearch] = React.useState("")
  const [showAllCommits, setShowAllCommits] = React.useState(false)

  const commits = REPO_TELEMETRY.commits

  const { stats: devStats, kpiSparklines, velocitySeries, velocityGranularity } =
    React.useMemo(() => computeDevMetrics(REPO_TELEMETRY), [])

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

        {/* Repository KPI Grid (Shared reusable KpiMetricCard) */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <KpiMetricCard
            title="Total Commits"
            icon={<GitCommitHorizontal className="size-4 text-blue-500" />}
            value={devStats.totalCommits}
            sparklineValues={kpiSparklines.commitsCumulative}
            sparklineColor="#3b82f6"
            subtitle={
              <>
                <span className="font-mono text-foreground">{devStats.indexedCommits}</span>{" "}
                indexed ·{" "}
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {devStats.conventionalRate}%
                </span>{" "}
                conventional
              </>
            }
          />
          <KpiMetricCard
            title="Recent Code Churn"
            icon={<FileCode2 className="size-4 text-emerald-500" />}
            value={`+${devStats.totalInsertions.toLocaleString()}`}
            valueClassName="text-emerald-600 dark:text-emerald-400"
            sparklineValues={kpiSparklines.churnPerCommit}
            sparklineColor="#10b981"
            subtitle={
              <>
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  -{devStats.totalDeletions.toLocaleString()}
                </span>{" "}
                deletions across{" "}
                <span className="font-mono text-foreground">{devStats.totalFilesTouched}</span>{" "}
                file edits
              </>
            }
          />
          <KpiMetricCard
            title="Skills & Kit Modules"
            icon={<Layers className="size-4 text-violet-500" />}
            value={
              <>
                {REPO_TELEMETRY.skillNames.length}{" "}
                <span className="text-sm font-normal text-muted-foreground">skills</span>
              </>
            }
            sparklineValues={kpiSparklines.skillsSeries}
            sparklineColor="#8b5cf6"
            subtitle={
              <>
                <span className="font-mono text-foreground">
                  {REPO_TELEMETRY.exampleFiles.length}
                </span>{" "}
                standalone HTML builds
              </>
            }
          />
          <KpiMetricCard
            title="UI Component Library"
            icon={<Sparkles className="size-4 text-amber-500" />}
            value={REPO_TELEMETRY.uiComponentCount}
            sparklineValues={kpiSparklines.filesPerCommit}
            sparklineColor="#f59e0b"
            subtitle="shadcn primitives · React 19 · Vite 8"
          />
        </div>

        {/* Repository Hygiene & Latest Head Strip */}
        <Card className="overflow-hidden border-border/80 py-0">
          <CardContent className="grid grid-cols-1 divide-y divide-border/70 p-0 md:grid-cols-12 md:divide-x md:divide-y-0">
            {/* Cell 1: Conventional Discipline */}
            <div className="flex flex-col justify-center gap-2 p-4 md:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Commit Hygiene
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {devStats.conventionalRate}%
                </span>
              </div>
              <Progress value={devStats.conventionalRate} className="h-1.5" />
              <p className="text-[11px] text-muted-foreground">
                Conventional format across{" "}
                <span className="font-mono text-foreground">{commits.length}</span> indexed commits
              </p>
            </div>

            {/* Cell 2: Multi-Segment Commit Mix */}
            {(() => {
              const total = Math.max(1, commits.length)
              const otherCount = Math.max(
                0,
                commits.length - devStats.featCount - devStats.docsCount
              )
              const featPct = (devStats.featCount / total) * 100
              const docsPct = (devStats.docsCount / total) * 100
              const otherPct = Math.max(0, 100 - featPct - docsPct)
              return (
                <div className="flex flex-col justify-center gap-2 p-4 md:col-span-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Commit Mix
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                      <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        {devStats.featCount} feat
                      </span>
                      <span className="flex items-center gap-1 text-blue-700 dark:text-blue-400">
                        <span className="size-1.5 rounded-full bg-blue-500" />
                        {devStats.docsCount} docs
                      </span>
                    </div>
                  </div>
                  <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${featPct}%` }}
                      title={`feat: ${devStats.featCount}`}
                    />
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${docsPct}%` }}
                      title={`docs: ${devStats.docsCount}`}
                    />
                    <div
                      className="h-full bg-amber-500/75"
                      style={{ width: `${otherPct}%` }}
                      title={`other (fix/refactor/style/build): ${otherCount}`}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    <span className="font-mono text-foreground">{otherCount}</span> fix, refactor, style &amp; build commits
                  </p>
                </div>
              )
            })()}

            {/* Cell 3: Latest HEAD Commit */}
            <div className="flex min-w-0 flex-col justify-center gap-1.5 bg-muted/20 p-4 md:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Latest Head
                </span>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="h-4 px-1.5 font-mono text-[10px]">
                    {commits[0]?.shortHash ?? "HEAD"}
                  </Badge>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {commits[0]?.date ?? "local"}
                  </span>
                </div>
              </div>
              <p
                className="truncate text-xs font-medium text-foreground"
                title={commits[0]?.subject ?? "Workspace initialized"}
              >
                {commits[0]?.subject ?? "Workspace initialized"}
              </p>
              <p className="font-mono text-[10px] text-muted-foreground">
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{commits[0]?.insertions ?? 0}
                </span>{" "}
                /{" "}
                <span className="text-rose-600 dark:text-rose-400">
                  -{commits[0]?.deletions ?? 0}
                </span>{" "}
                · {commits[0]?.filesChanged ?? 0}{" "}
                {(commits[0]?.filesChanged ?? 0) === 1 ? "file" : "files"}
              </p>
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
                {velocityGranularity === "per-commit"
                  ? `Chronological per-commit cadence (${velocitySeries.length} indexed commits), files touched, and diff volume.`
                  : "Daily commit cadence, files touched, and diff line volume from git history."}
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
              className="aspect-auto h-[290px] w-full"
            >
              {chartMetricMode === "velocity" ? (
                <AreaChart
                  data={velocitySeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 14 }}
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
                    angle={-35}
                    textAnchor="end"
                    height={64}
                    interval="preserveStartEnd"
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tickLine={false} axisLine={false} width={34} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend verticalAlign="top" content={<ChartLegendContent className="pb-2" />} />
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
                  data={velocitySeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 14 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    angle={-35}
                    textAnchor="end"
                    height={64}
                    interval="preserveStartEnd"
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tickLine={false} axisLine={false} width={44} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend verticalAlign="top" content={<ChartLegendContent className="pb-2" />} />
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
      <DevArchitectureDiagrams />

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
