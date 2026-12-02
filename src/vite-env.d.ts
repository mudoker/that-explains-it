/// <reference types="vite/client" />

declare module "virtual:repo-telemetry" {
  export interface RepoCommit {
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

  export interface RepoTelemetry {
    generatedAt: string
    branch: string
    totalCommitCount: number
    commits: RepoCommit[]
    skillNames: string[]
    exampleFiles: string[]
    uiComponentCount: number
  }

  export const REPO_TELEMETRY: RepoTelemetry
  export default REPO_TELEMETRY
}
