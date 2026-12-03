import * as React from "react"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Compass,
  LayoutDashboard,
  RefreshCw,
  Search,
  Settings,
  Wifi,
  WifiOff,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"
import { playMechanicalClick } from "@/lib/audio"

/* =============================================================================
   404 NOT FOUND PAGE
   ============================================================================= */

interface NotFoundPageProps {
  pathname: string
  onNavigateDashboard: () => void
  onNavigateSettings: () => void
  onSelectMachine: (machine: MachineDefinition) => void
  onOpenCommand: () => void
}

export function NotFoundPage({
  pathname,
  onNavigateDashboard,
  onNavigateSettings,
  onSelectMachine,
  onOpenCommand,
}: NotFoundPageProps) {
  const featuredMachines = React.useMemo(() => MACHINES.slice(0, 3), [])

  const handleGoBack = () => {
    playMechanicalClick()
    if (window.history.length > 1) {
      window.history.back()
    } else {
      onNavigateDashboard()
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-3xl flex-col items-center justify-center p-4 sm:p-8">
      <Card className="w-full border-border/80 shadow-xs">
        <CardHeader className="space-y-3 border-b border-border/70 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 border-amber-500/40 bg-amber-500/10 font-mono text-[11px] text-amber-700 dark:text-amber-400"
            >
              <Compass className="size-3.5" />
              <span>HTTP 404 · ROUTE UNMAPPED</span>
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              ERR_ROUTE_NOT_FOUND
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Page not found
            </h1>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              The path{" "}
              <code className="rounded border border-border/80 bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                {pathname || "/unknown"}
              </code>{" "}
              does not match any dashboard view, simulation route, or settings panel.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Primary Recovery Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              onClick={() => {
                playMechanicalClick()
                onNavigateDashboard()
              }}
              className="gap-2 text-xs"
            >
              <LayoutDashboard className="size-3.5" />
              <span>Return to Dashboard</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleGoBack}
              className="gap-2 text-xs"
            >
              <ArrowLeft className="size-3.5" />
              <span>Go Back</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                onOpenCommand()
              }}
              className="gap-2 text-xs"
            >
              <Search className="size-3.5" />
              <span>Quick Jump</span>
              <kbd className="rounded border bg-muted px-1 font-mono text-[10px]">⌘K</kbd>
            </Button>
          </div>

          {/* Suggested Valid Destinations */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Available Destinations
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {featuredMachines.map((machine) => (
                <button
                  key={machine.id}
                  type="button"
                  onClick={() => {
                    playMechanicalClick()
                    onSelectMachine(machine)
                  }}
                  className="group flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-2.5 text-left transition-colors hover:border-primary/60 hover:bg-accent/50"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-foreground">
                      {machine.shortName}
                    </div>
                    <div className="truncate font-mono text-[10px] text-muted-foreground">
                      /mechanisms/{machine.id}
                    </div>
                  </div>
                  <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  playMechanicalClick()
                  onNavigateSettings()
                }}
                className="group flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-2.5 text-left transition-colors hover:border-primary/60 hover:bg-accent/50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Settings className="size-3.5 text-muted-foreground" />
                    <span>System Settings</span>
                  </div>
                  <div className="truncate font-mono text-[10px] text-muted-foreground">
                    /settings
                  </div>
                </div>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* =============================================================================
   NETWORK / OFFLINE ERROR PAGE
   ============================================================================= */

interface NetworkErrorPageProps {
  isActuallyOffline: boolean
  lastCheckedAt: string
  isChecking: boolean
  onRetry: () => void
  onContinueOffline: () => void
  onNavigateDashboard: () => void
}

export function NetworkErrorPage({
  isActuallyOffline,
  lastCheckedAt,
  isChecking,
  onRetry,
  onContinueOffline,
  onNavigateDashboard,
}: NetworkErrorPageProps) {
  return (
    <div
      className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-3xl flex-col items-center justify-center p-4 sm:p-8"
      role="alert"
      aria-live="assertive"
    >
      <Card className="w-full border-destructive/40 shadow-xs">
        <CardHeader className="space-y-3 border-b border-border/70 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 border-destructive/40 bg-destructive/10 font-mono text-[11px] text-destructive"
            >
              <WifiOff className="size-3.5" />
              <span>NETWORK ERROR · {isActuallyOffline ? "OFFLINE" : "SIMULATED"}</span>
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              ERR_INTERNET_DISCONNECTED
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Connection interrupted
            </h1>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              We couldn&apos;t verify network connectivity to remote assets. Check your internet connection and retry, or continue using locally bundled 3D simulations in offline mode.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Live Telemetry Diagnostics Box */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-border/70 bg-muted/35 p-3.5 font-mono text-xs sm:grid-cols-3">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Link Status
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                {isActuallyOffline ? (
                  <>
                    <span className="size-2 rounded-full bg-destructive" />
                    <span>Disconnected</span>
                  </>
                ) : (
                  <>
                    <Wifi className="size-3.5 text-emerald-500" />
                    <span>Reachable (Preview)</span>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Local Solvers
              </div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                Available Offline
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Last Probe
              </div>
              <div className="font-semibold text-foreground tabular-nums">
                {lastCheckedAt}
              </div>
            </div>
          </div>

          {/* Recovery Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              onClick={() => {
                playMechanicalClick()
                onRetry()
              }}
              disabled={isChecking}
              className="gap-2 text-xs"
            >
              <RefreshCw className={`size-3.5 ${isChecking ? "animate-spin" : ""}`} />
              <span>{isChecking ? "Checking connection…" : "Retry Connection"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                playMechanicalClick()
                onContinueOffline()
              }}
              className="gap-2 text-xs"
            >
              <LayoutDashboard className="size-3.5" />
              <span>Continue Offline</span>
            </Button>

            {!isActuallyOffline && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  playMechanicalClick()
                  onNavigateDashboard()
                }}
                className="gap-1.5 text-xs"
              >
                <ArrowLeft className="size-3.5" />
                <span>Exit Preview</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* =============================================================================
   RUNTIME ERROR BOUNDARY
   ============================================================================= */

interface AppErrorBoundaryProps {
  children: React.ReactNode
  onReset?: () => void
}

interface AppErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, errorMessage: "" }
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected rendering error occurred.",
    }
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: "" })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-dvh w-full items-center justify-center bg-background p-6 text-foreground"
          role="alert"
        >
          <Card className="w-full max-w-lg border-destructive/40">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="size-5" />
                <CardTitle className="text-lg">Something went wrong</CardTitle>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                A runtime exception interrupted this view. You can recover without losing your saved settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <pre className="overflow-x-auto rounded-md border border-border/70 bg-muted/50 p-3 font-mono text-xs text-foreground">
                {this.state.errorMessage}
              </pre>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={this.handleRecover} className="gap-1.5 text-xs">
                  <RefreshCw className="size-3.5" />
                  <span>Recover View</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="text-xs"
                >
                  Hard Reload
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
