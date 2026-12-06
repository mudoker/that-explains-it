import type { RepoCommit, RepoTelemetry } from "virtual:repo-telemetry"

export interface DevVelocityPoint {
  key: string
  label: string
  subject?: string
  commits: number
  files: number
  insertions: number
  deletions: number
}

export interface DevMetricsBundle {
  stats: {
    totalCommits: number
    indexedCommits: number
    totalInsertions: number
    totalDeletions: number
    totalFilesTouched: number
    conventionalRate: number
    featCount: number
    docsCount: number
  }
  kpiSparklines: {
    commitsCumulative: number[]
    churnPerCommit: number[]
    skillsSeries: number[]
    filesPerCommit: number[]
  }
  velocitySeries: DevVelocityPoint[]
  velocityGranularity: "per-commit" | "daily"
}

/**
 * Single source of truth for Development Telemetry KPIs, sparklines, and velocity/churn series.
 * Automatically switches from daily buckets to chronological per-commit series when commits span < 5 days
 * so the Repository Velocity & Code Churn chart always displays rich, accurate git history.
 */
export function computeDevMetrics(telemetry: RepoTelemetry): DevMetricsBundle {
  const commits: RepoCommit[] = telemetry.commits ?? []
  const chronological = [...commits].reverse()

  let totalInsertions = 0
  let totalDeletions = 0
  let totalFilesTouched = 0
  let conventionalCount = 0
  let featCount = 0
  let docsCount = 0

  const commitsCumulative: number[] = []
  const churnPerCommit: number[] = []
  const filesPerCommit: number[] = []

  const byDate = new Map<string, DevVelocityPoint>()

  chronological.forEach((c, idx) => {
    totalInsertions += c.insertions
    totalDeletions += c.deletions
    totalFilesTouched += c.filesChanged
    if (c.type !== "other") conventionalCount += 1
    if (c.type === "feat") featCount += 1
    if (c.type === "docs") docsCount += 1

    commitsCumulative.push(idx + 1)
    churnPerCommit.push(c.insertions + c.deletions)
    filesPerCommit.push(c.filesChanged)

    const dateKey = c.date || "Unknown"
    const existing = byDate.get(dateKey)
    if (existing) {
      existing.commits += 1
      existing.files += c.filesChanged
      existing.insertions += c.insertions
      existing.deletions += c.deletions
    } else {
      byDate.set(dateKey, {
        key: dateKey,
        label: dateKey.length >= 10 ? dateKey.slice(5) : dateKey,
        commits: 1,
        files: c.filesChanged,
        insertions: c.insertions,
        deletions: c.deletions,
      })
    }
  })

  const dailyBuckets = Array.from(byDate.values()).sort((a, b) => a.key.localeCompare(b.key))
  const usePerCommit = dailyBuckets.length < 5 && chronological.length > 1

  const velocitySeries: DevVelocityPoint[] = usePerCommit
    ? chronological.map((c, idx) => ({
        key: c.hash || String(idx),
        label: `#${idx + 1} ${c.shortHash}`,
        subject: c.subject,
        commits: idx + 1,
        files: c.filesChanged,
        insertions: c.insertions,
        deletions: c.deletions,
      }))
    : dailyBuckets

  // Use daily buckets for crisp sparkline cadence when multi-day history exists
  const sparklineCommits = usePerCommit
    ? commitsCumulative
    : dailyBuckets.reduce<number[]>((acc, d) => {
        const prev = acc.length > 0 ? acc[acc.length - 1] : 0
        acc.push(prev + d.commits)
        return acc
      }, [])
  const sparklineChurn = usePerCommit
    ? churnPerCommit
    : dailyBuckets.map((d) => d.insertions + d.deletions)
  const sparklineFiles = usePerCommit
    ? filesPerCommit
    : dailyBuckets.map((d) => d.files)

  // Monotonic skill/module registration curve ending at current skill count
  const skillCount = telemetry.skillNames.length
  const skillsSeries = Array.from({ length: Math.max(2, skillCount) }, (_, i) => i + 1)

  return {
    stats: {
      totalCommits: telemetry.totalCommitCount || commits.length,
      indexedCommits: commits.length,
      totalInsertions,
      totalDeletions,
      totalFilesTouched,
      conventionalRate:
        commits.length > 0 ? Math.round((conventionalCount / commits.length) * 100) : 100,
      featCount,
      docsCount,
    },
    kpiSparklines: {
      commitsCumulative: sparklineCommits,
      churnPerCommit: sparklineChurn,
      skillsSeries,
      filesPerCommit: sparklineFiles,
    },
    velocitySeries,
    velocityGranularity: usePerCommit ? "per-commit" : "daily",
  }
}
