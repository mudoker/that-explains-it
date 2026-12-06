import { execSync } from "node:child_process"
import { existsSync, readdirSync, watch, type FSWatcher } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

interface ParsedCommit {
  hash: string
  shortHash: string
  subject: string
  type: "feat" | "docs" | "fix" | "refactor" | "chore" | "style" | "other"
  scope: string
  author: string
  date: string
  filesChanged: number
  insertions: number
  deletions: number
}

function collectRepoTelemetry(rootDir: string) {
  let branch: string
  let totalCommitCount: number
  const commits: ParsedCommit[] = []

  // Vercel & CI runners default to shallow clones (--depth=10); unshallow so
  // production telemetry matches full local git history.
  try {
    const isShallow = execSync("git rev-parse --is-shallow-repository", {
      cwd: rootDir,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
    if (isShallow === "true") {
      execSync("git fetch --unshallow --no-tags", {
        cwd: rootDir,
        stdio: "ignore",
        timeout: 15_000,
      })
    }
  } catch {
    // Ignore when offline or without remote access
  }

  try {
    branch = execSync("git rev-parse --abbrev-ref HEAD", {
      cwd: rootDir,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
  } catch {
    branch = "main"
  }

  try {
    const countRaw = execSync("git rev-list --count HEAD", {
      cwd: rootDir,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
    totalCommitCount = Number.parseInt(countRaw, 10) || 0
  } catch {
    totalCommitCount = 0
  }

  try {
    const raw = execSync(
      'git log -n 500 --numstat --format="COMMIT_START|%H|%h|%s|%an|%cs"',
      {
        cwd: rootDir,
        encoding: "utf-8",
        maxBuffer: 16 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"],
      }
    )

    let current: ParsedCommit | null = null
    for (const line of raw.split("\n")) {
      if (line.startsWith("COMMIT_START|")) {
        if (current) commits.push(current)
        const [, hash, shortHash, subject, author, date] = line.split("|")
        const match = /^([a-z]+)(?:\(([^)]+)\))?!?:\s*(.*)$/i.exec(subject ?? "")
        const rawType = (match?.[1] ?? "other").toLowerCase()
        const allowed = new Set(["feat", "docs", "fix", "refactor", "chore", "style"])
        const type = (allowed.has(rawType) ? rawType : "other") as ParsedCommit["type"]
        current = {
          hash: hash ?? "",
          shortHash: shortHash ?? "",
          subject: subject ?? "",
          type,
          scope: match?.[2] ?? "core",
          author: author ?? "unknown",
          date: date ?? "",
          filesChanged: 0,
          insertions: 0,
          deletions: 0,
        }
      } else if (current && line.trim()) {
        const parts = line.split("\t")
        if (parts.length >= 3) {
          const ins = Number.parseInt(parts[0], 10)
          const del = Number.parseInt(parts[1], 10)
          current.filesChanged += 1
          if (!Number.isNaN(ins)) current.insertions += ins
          if (!Number.isNaN(del)) current.deletions += del
        }
      }
    }
    if (current) commits.push(current)
  } catch {
    // Fallback handled gracefully when outside a git repo
  }

  const skillsDir = resolve(rootDir, "skills")
  const skillNames = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : []

  const examplesDir = resolve(rootDir, "examples")
  const exampleFiles = existsSync(examplesDir)
    ? readdirSync(examplesDir).filter((f) => f.endsWith(".html")).sort()
    : []

  const uiDir = resolve(rootDir, "src/components/ui")
  const uiComponentCount = existsSync(uiDir)
    ? readdirSync(uiDir).filter((f) => f.endsWith(".tsx")).length
    : 0

  return {
    generatedAt: new Date().toISOString(),
    branch,
    totalCommitCount: totalCommitCount || commits.length,
    commits,
    skillNames,
    exampleFiles,
    uiComponentCount,
  }
}

function repoTelemetryPlugin(): Plugin {
  const virtualId = "virtual:repo-telemetry"
  const resolvedId = "\0" + virtualId
  const rootDir = import.meta.dirname

  return {
    name: "repo-telemetry-plugin",
    resolveId(id) {
      if (id === virtualId) return resolvedId
    },
    load(id) {
      if (id === resolvedId) {
        const data = collectRepoTelemetry(rootDir)
        return `export const REPO_TELEMETRY = ${JSON.stringify(data)};\nexport default REPO_TELEMETRY;\n`
      }
    },
    configureServer(server) {
      const triggerReload = () => {
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: "full-reload" })
        }
      }

      const watchTargets = [
        resolve(rootDir, "skills"),
        resolve(rootDir, "examples"),
        resolve(rootDir, "src/components/ui"),
      ]
      watchTargets.forEach((target) => {
        if (existsSync(target)) {
          server.watcher.add(target)
        }
      })

      const invalidateTelemetry = (changedPath: string) => {
        const normalized = changedPath.replace(/\\/g, "/")
        if (
          normalized.includes("/skills/") ||
          normalized.includes("/examples/") ||
          normalized.includes("/src/components/ui/")
        ) {
          triggerReload()
        }
      }

      server.watcher.on("add", invalidateTelemetry)
      server.watcher.on("unlink", invalidateTelemetry)
      server.watcher.on("change", invalidateTelemetry)

      // Chokidar ignores .git/** by default, so watch .git/logs/HEAD & refs directly
      const gitWatchers: FSWatcher[] = []
      const gitTargets = [
        resolve(rootDir, ".git/logs/HEAD"),
        resolve(rootDir, ".git/refs/heads"),
      ]
      for (const target of gitTargets) {
        if (existsSync(target)) {
          try {
            gitWatchers.push(watch(target, () => triggerReload()))
          } catch {
            // ignore unsupported fs.watch environments
          }
        }
      }
      server.httpServer?.once("close", () => {
        gitWatchers.forEach((w) => w.close())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), repoTelemetryPlugin()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) return "three"
          if (id.includes("node_modules/recharts")) return "recharts"
          if (id.includes("node_modules/motion") || id.includes("node_modules/framer-motion")) return "motion"
          if (id.includes("node_modules/radix-ui")) return "radix"
          if (id.includes("node_modules/lucide-react")) return "icons"
        },
      },
    },
  },
})
