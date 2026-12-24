import * as React from "react"
import { WifiOff, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { Button } from "@/components/ui/button"
import {
  AppSidebar,
  type DashboardSectionId,
  type DevelopmentSectionId,
  type NavView,
} from "@/components/layout/AppSidebar"
import { AppHeader } from "@/components/layout/AppHeader"
import { DashboardPage } from "@/components/dashboard/DashboardPage"
import { DevelopmentPage } from "@/components/development/DevelopmentPage"
import { MachinePageRouter } from "@/pages/machines/index.tsx"
import { DsaPage } from "@/components/machine/DsaPage"
import { CryptoPage } from "@/components/machine/CryptoPage"
import { InternetWikiPage } from "@/components/machine/InternetWikiPage"
import { AgentWikiPage } from "@/components/machine/AgentWikiPage"
import { SettingsPage } from "@/components/settings/SettingsPage"
import { CommandPalette } from "@/components/modals/CommandPalette"
import {
  AppErrorBoundary,
  NetworkErrorPage,
  NotFoundPage,
} from "@/components/errors/ErrorPages"
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"

function parseRoute(
  pathname: string,
  machines: MachineDefinition[]
): {
  view: NavView
  machineId?: string
} {
  const normalized = pathname.replace(/\/+$/, "") || "/"

  if (normalized === "/" || normalized === "/dashboard") {
    return { view: "dashboard" }
  }
  if (normalized === "/development") {
    return { view: "development" }
  }
  if (normalized === "/settings") {
    return { view: "settings" }
  }
  if (normalized === "/network-error") {
    return { view: "network-error" }
  }
  if (normalized.startsWith("/mechanisms/")) {
    const id = decodeURIComponent(normalized.slice("/mechanisms/".length))
    const found = machines.find((m) => m.id === id)
    if (found) {
      return { view: "mechanism", machineId: found.id }
    }
    return { view: "not-found" }
  }
  return { view: "not-found" }
}

function getPathForView(
  view: NavView,
  activeMachine: MachineDefinition | null
): string {
  switch (view) {
    case "dashboard":
      return "/"
    case "development":
      return "/development"
    case "mechanism":
      return activeMachine ? `/mechanisms/${activeMachine.id}` : "/"
    case "settings":
      return "/settings"
    case "network-error":
      return "/network-error"
    case "not-found":
      return "/404"
  }
}

function formatProbeTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

export function App() {
  // Always read directly from live MACHINES module (reflects HMR additions/edits/deletions instantly)
  const machines = MACHINES

  const initialRoute = React.useMemo(
    () =>
      parseRoute(
        typeof window !== "undefined" ? window.location.pathname : "/",
        MACHINES
      ),
    []
  )

  const [currentView, setCurrentView] = React.useState<NavView>(
    initialRoute.view
  )
  const [currentPathname, setCurrentPathname] = React.useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  )
  const [activeDashboardSection, setActiveDashboardSection] =
    React.useState<DashboardSectionId>("summary")
  const [activeDevelopmentSection, setActiveDevelopmentSection] =
    React.useState<DevelopmentSectionId>("summary")

  // Store only the machine ID so edits/additions/deletions to MACHINES never leave a stale object snapshot
  const [activeMachineId, setActiveMachineId] = React.useState<string | null>(
    () =>
      initialRoute.machineId ??
      MACHINES.find((m) => m.id === "radial-engine")?.id ??
      MACHINES[0]?.id ??
      null
  )
  const [commandOpen, setCommandOpen] = React.useState(false)

  // Live resolved activeMachine (auto-falls back cleanly if the previously selected model is deleted)
  const activeMachine = React.useMemo<MachineDefinition | null>(() => {
    if (machines.length === 0) return null
    return machines.find((m) => m.id === activeMachineId) ?? machines[0] ?? null
  }, [machines, activeMachineId])

  // Live Network Online / Offline State
  const [isOnline, setIsOnline] = React.useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  )
  const [offlineDismissed, setOfflineDismissed] = React.useState(false)
  const [isCheckingNetwork, setIsCheckingNetwork] = React.useState(false)
  const [lastCheckedAt, setLastCheckedAt] = React.useState<string>(() =>
    formatProbeTime()
  )

  const pushHistoryPath = React.useCallback((nextPath: string) => {
    setCurrentPathname(nextPath)
    if (typeof window !== "undefined" && window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath)
    }
  }, [])

  const handleNavigate = React.useCallback(
    (view: NavView, customPath?: string) => {
      setCurrentView(view)
      const path = customPath ?? getPathForView(view, activeMachine)
      pushHistoryPath(path)
    },
    [activeMachine, pushHistoryPath]
  )

  const handleSelectMachine = React.useCallback(
    (machine: MachineDefinition) => {
      setActiveMachineId(machine.id)
      setCurrentView("mechanism")
      pushHistoryPath(`/mechanisms/${machine.id}`)
    },
    [pushHistoryPath]
  )

  const handleNavigateDashboardSection = React.useCallback(
    (section: DashboardSectionId) => {
      setActiveDashboardSection(section)
      setCurrentView("dashboard")
      pushHistoryPath("/")
      requestAnimationFrame(() => {
        document
          .getElementById(`dashboard-section-${section}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    },
    [pushHistoryPath]
  )

  const handleNavigateDevelopmentSection = React.useCallback(
    (section: DevelopmentSectionId) => {
      setActiveDevelopmentSection(section)
      setCurrentView("development")
      pushHistoryPath("/development")
      requestAnimationFrame(() => {
        document
          .getElementById(`dev-section-${section}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    },
    [pushHistoryPath]
  )

  // Sync browser Back / Forward navigation
  React.useEffect(() => {
    const handlePopState = () => {
      const nextPathname = window.location.pathname
      setCurrentPathname(nextPathname)
      const parsed = parseRoute(nextPathname, machines)
      setCurrentView(parsed.view)
      if (parsed.machineId) {
        setActiveMachineId(parsed.machineId)
      }
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [machines])

  // Subscribe to real browser online / offline events
  React.useEffect(() => {
    const handleOffline = () => {
      setIsOnline(false)
      setOfflineDismissed(false)
      setLastCheckedAt(formatProbeTime())
      toast.error("Network connection lost", {
        description:
          "Switched to offline recovery view. Local simulations remain available.",
      })
    }
    const handleOnline = () => {
      setIsOnline(true)
      setOfflineDismissed(false)
      setLastCheckedAt(formatProbeTime())
      toast.success("Back online", {
        description: "Network connectivity has been restored.",
      })
    }
    window.addEventListener("offline", handleOffline)
    window.addEventListener("online", handleOnline)
    return () => {
      window.removeEventListener("offline", handleOffline)
      window.removeEventListener("online", handleOnline)
    }
  }, [])

  // Effective view: if user was viewing a deleted machine and catalog is empty, fall back to dashboard
  const effectiveView: NavView = React.useMemo(() => {
    if (!isOnline && !offlineDismissed) return "network-error"
    if (currentView === "mechanism" && !activeMachine) return "dashboard"
    return currentView
  }, [isOnline, offlineDismissed, currentView, activeMachine])

  // Update SPA document title on view transitions
  React.useEffect(() => {
    const titleMap: Record<NavView, string> = {
      dashboard: "Platform Dashboard | That Explains It",
      development: "Development Telemetry | That Explains It",
      mechanism: `${activeMachine?.name ?? "3D Stage"} | That Explains It`,
      settings: "System Settings | That Explains It",
      "not-found": "404 Not Found | That Explains It",
      "network-error": "Network Error | That Explains It",
    }
    document.title = titleMap[effectiveView]
  }, [effectiveView, activeMachine?.name])

  const handleRetryConnection = React.useCallback(async () => {
    setIsCheckingNetwork(true)
    try {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), 4000)
      const response = await fetch(window.location.origin, {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal,
      })
      window.clearTimeout(timeoutId)

      if (response.ok || navigator.onLine) {
        setIsOnline(true)
        setOfflineDismissed(false)
        setLastCheckedAt(formatProbeTime())
        if (currentView === "network-error") {
          handleNavigate("dashboard")
        }
        toast.success("Connection verified", {
          description: "Network link is active and responding normally.",
        })
        return
      }
      throw new Error("Origin unreachable")
    } catch {
      setIsOnline(navigator.onLine)
      setLastCheckedAt(formatProbeTime())
      toast.error("Still unable to reach network", {
        description: "Verify your connection or choose Continue Offline.",
      })
    } finally {
      setIsCheckingNetwork(false)
    }
  }, [currentView, handleNavigate])

  return (
    <ThemeProvider defaultTheme="system" storageKey="that-explains-it-theme">
      <TooltipProvider delayDuration={150}>
        <AppErrorBoundary onReset={() => handleNavigate("dashboard")}>
          <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-dvh w-full bg-background text-foreground">
              <AppSidebar
                machines={machines}
                currentView={effectiveView}
                onNavigate={handleNavigate}
                activeDashboardSection={activeDashboardSection}
                onNavigateDashboardSection={handleNavigateDashboardSection}
                activeDevelopmentSection={activeDevelopmentSection}
                onNavigateDevelopmentSection={handleNavigateDevelopmentSection}
                activeMachine={activeMachine}
                onSelectMachine={handleSelectMachine}
                onOpenCommand={() => setCommandOpen(true)}
              />

              <SidebarInset className="flex min-h-dvh min-w-0 flex-1 flex-col bg-background text-foreground">
                {/* Compact Non-Blocking Offline Banner when user chose Continue Offline */}
                {!isOnline && offlineDismissed && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-between gap-3 border-b border-amber-500/40 bg-amber-500/12 px-4 py-1.5 text-xs text-amber-900 dark:text-amber-200"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <WifiOff className="size-3.5 shrink-0" />
                      <span className="truncate">
                        Offline mode active — local 3D simulations and solvers remain available.
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleRetryConnection}
                      disabled={isCheckingNetwork}
                      className="shrink-0 gap-1 text-[11px]"
                    >
                      <RefreshCw
                        className={`size-3 ${isCheckingNetwork ? "animate-spin" : ""}`}
                      />
                      <span>Reconnect</span>
                    </Button>
                  </div>
                )}

                {effectiveView === "mechanism" && activeMachine ? (
                  activeMachine.id.startsWith("dsa-") ? (
                    <DsaPage
                      key={activeMachine.id}
                      machine={activeMachine}
                      machines={machines}
                      onSelectMachine={handleSelectMachine}
                    />
                  ) : activeMachine.id.startsWith("crypto-") ? (
                    <CryptoPage
                      key={activeMachine.id}
                      machine={activeMachine}
                      machines={machines}
                      onSelectMachine={handleSelectMachine}
                    />
                  ) : activeMachine.id.startsWith("internet-") ? (
                    <InternetWikiPage
                      key={activeMachine.id}
                      machine={activeMachine}
                      machines={machines}
                      onSelectMachine={handleSelectMachine}
                    />
                  ) : activeMachine.id.startsWith("agent-") ? (
                    <AgentWikiPage
                      key={activeMachine.id}
                      machine={activeMachine}
                      machines={machines}
                      onSelectMachine={handleSelectMachine}
                    />
                  ) : (
                    <MachinePageRouter
                      key={activeMachine.id}
                      machine={activeMachine}
                      onNavigateDashboard={() => handleNavigate("dashboard")}
                      onSelectMachine={handleSelectMachine}
                    />
                  )
                ) : (
                  <>
                    <AppHeader
                      machines={machines}
                      currentView={effectiveView}
                      onNavigate={handleNavigate}
                      activeMachine={activeMachine}
                      onSelectMachine={handleSelectMachine}
                      onOpenCommand={() => setCommandOpen(true)}
                    />

                    <main className="flex-1 overflow-y-auto bg-background text-foreground">
                      {effectiveView === "dashboard" && (
                        <DashboardPage
                          machines={machines}
                          activeMachine={activeMachine}
                          onSelectMachine={handleSelectMachine}
                          onOpenCommand={() => setCommandOpen(true)}
                        />
                      )}

                      {effectiveView === "development" && <DevelopmentPage />}

                      {effectiveView === "settings" && (
                        <SettingsPage
                          isOnline={isOnline}
                          onPreviewNotFound={() =>
                            handleNavigate("not-found", "/404-preview")
                          }
                          onPreviewNetworkError={() =>
                            handleNavigate("network-error", "/network-error")
                          }
                        />
                      )}

                      {effectiveView === "not-found" && (
                        <NotFoundPage
                          pathname={currentPathname}
                          onNavigateDashboard={() => handleNavigate("dashboard")}
                          onNavigateSettings={() => handleNavigate("settings")}
                          onSelectMachine={handleSelectMachine}
                          onOpenCommand={() => setCommandOpen(true)}
                        />
                      )}

                      {effectiveView === "network-error" && (
                        <NetworkErrorPage
                          isActuallyOffline={!isOnline}
                          lastCheckedAt={lastCheckedAt}
                          isChecking={isCheckingNetwork}
                          onRetry={handleRetryConnection}
                          onContinueOffline={() => {
                            setOfflineDismissed(true)
                            if (currentView === "network-error") {
                              handleNavigate("dashboard")
                            }
                          }}
                          onNavigateDashboard={() => handleNavigate("dashboard")}
                        />
                      )}
                    </main>
                  </>
                )}
              </SidebarInset>
            </div>
          </SidebarProvider>

          {/* Global Quick Command Palette (accessible everywhere via ⌘K) */}
          <CommandPalette
            machines={machines}
            open={commandOpen}
            onOpenChange={setCommandOpen}
            onNavigate={handleNavigate}
            onNavigateDashboardSection={handleNavigateDashboardSection}
            onNavigateDevelopmentSection={handleNavigateDevelopmentSection}
            onSelectMachine={handleSelectMachine}
          />

          {/* Sonner Toast Notifications */}
          <Toaster position="bottom-right" />
        </AppErrorBoundary>
      </TooltipProvider>
    </ThemeProvider>
  )
}

export default App
