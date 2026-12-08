import * as React from "react"
import {
  LayoutDashboard,
  Settings,
  ChevronRight,
  Search,
  BarChart3,
  GitCommitHorizontal,
  GitFork,
  Sparkles,
  ChevronsUpDown,
  Terminal,
  Wrench,
  Layers,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { groupMachinesByDomain } from "@/data/domains"
import { getCategoryIcon, getDomainIcon } from "@/data/category-icons"
import type { MachineDefinition } from "@/types/machine"
import { playMechanicalClick } from "@/lib/audio"

export type NavView =
  | "dashboard"
  | "development"
  | "mechanism"
  | "settings"
  | "not-found"
  | "network-error"

export type DashboardSectionId = "summary" | "charts" | "diagrams" | "directory"
export type DevelopmentSectionId = "summary" | "charts" | "architecture" | "commits"

interface AppSidebarProps {
  machines: MachineDefinition[]
  currentView: NavView
  onNavigate: (view: NavView) => void
  activeDashboardSection: DashboardSectionId
  onNavigateDashboardSection: (section: DashboardSectionId) => void
  activeDevelopmentSection: DevelopmentSectionId
  onNavigateDevelopmentSection: (section: DevelopmentSectionId) => void
  activeMachine: MachineDefinition | null
  onSelectMachine: (machine: MachineDefinition) => void
  onOpenCommand: () => void
}

const DASHBOARD_SECTIONS: {
  id: DashboardSectionId
  label: string
  icon: React.ElementType
}[] = [
  { id: "summary", label: "Platform Overview", icon: Sparkles },
  { id: "charts", label: "Catalog Analytics", icon: BarChart3 },
  { id: "diagrams", label: "Domain Maps", icon: GitFork },
  { id: "directory", label: "Simulation Directory", icon: Wrench },
]

const DEVELOPMENT_SECTIONS: {
  id: DevelopmentSectionId
  label: string
  icon: React.ElementType
}[] = [
  { id: "summary", label: "Repo Summary", icon: Sparkles },
  { id: "charts", label: "Velocity & Churn", icon: BarChart3 },
  { id: "architecture", label: "Architecture & Skills", icon: Layers },
  { id: "commits", label: "Commit History", icon: GitCommitHorizontal },
]

export function AppSidebar({
  machines,
  currentView,
  onNavigate,
  activeDashboardSection,
  onNavigateDashboardSection,
  activeDevelopmentSection,
  onNavigateDevelopmentSection,
  activeMachine,
  onSelectMachine,
  onOpenCommand,
}: AppSidebarProps) {
  const { state, setOpen } = useSidebar()
  const [dashboardGroupOpen, setDashboardGroupOpen] = React.useState(true)
  const [devGroupOpen, setDevGroupOpen] = React.useState(false)
  const [collapsedDomains, setCollapsedDomains] = React.useState<
    Record<string, boolean>
  >({})

  const groupedDomains = React.useMemo(
    () => groupMachinesByDomain(machines),
    [machines]
  )

  const allExpanded = groupedDomains.every((g) => !collapsedDomains[g.id])

  const handleToggleAllGroups = () => {
    playMechanicalClick()
    const nextCollapsed = allExpanded
    const updated: Record<string, boolean> = {}
    groupedDomains.forEach((g) => {
      updated[g.id] = nextCollapsed
    })
    setCollapsedDomains(updated)
  }

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {/* Brand Header + Quick Command Trigger */}
      <SidebarHeader className="gap-2.5 border-b border-sidebar-border/80 px-3 py-3">
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            onNavigate("dashboard")
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg p-1 text-left transition-colors hover:bg-sidebar-accent/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--iso-claude-orange)] text-[var(--ink-primary)] shadow-xs">
            <ChevronsUpDown className="size-5" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold leading-none tracking-tight">
              That Explains It
            </span>
            <span className="truncate font-mono text-[10px] uppercase tracking-wider text-sidebar-foreground/60">
              Engineering Studio
            </span>
          </div>
        </button>

        {/* Quick Search Bar (hidden when collapsed to icons) */}
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            onOpenCommand()
          }}
          className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-sidebar-border/80 bg-sidebar-accent/40 px-2.5 text-xs text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:hidden"
        >
          <Search className="size-3.5 shrink-0 opacity-70" />
          <span className="flex-1 truncate text-left">Jump to…</span>
          <kbd className="pointer-events-none rounded border border-sidebar-border bg-sidebar px-1.5 py-0.5 font-mono text-[10px] text-sidebar-foreground/60">
            ⌘K
          </kbd>
        </button>
      </SidebarHeader>

      <SidebarContent className="overscroll-contain [scrollbar-gutter:stable]">
        {/* Group 1: Workspace Overview */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-sidebar-foreground/55">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <Collapsible
                open={dashboardGroupOpen}
                onOpenChange={setDashboardGroupOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      isActive={currentView === "dashboard"}
                      onClick={() => {
                        playMechanicalClick()
                        onNavigate("dashboard")
                        if (state === "collapsed") {
                          setOpen(true)
                        }
                      }}
                      tooltip="Dashboard Overview"
                    >
                      <LayoutDashboard className="size-4 shrink-0" />
                      <span className="font-medium">Dashboard</span>
                      <ChevronRight className="ml-auto size-3.5 text-sidebar-foreground/50 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {DASHBOARD_SECTIONS.map((section) => {
                        const SectionIcon = section.icon
                        const isSectionActive =
                          currentView === "dashboard" &&
                          activeDashboardSection === section.id

                        return (
                          <SidebarMenuSubItem key={section.id}>
                            <SidebarMenuSubButton
                              asChild
                              size="sm"
                              isActive={isSectionActive}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  playMechanicalClick()
                                  onNavigateDashboardSection(section.id)
                                }}
                                className="w-full cursor-pointer text-left"
                              >
                                <SectionIcon className="size-3.5 shrink-0 opacity-75" />
                                <span className="truncate">{section.label}</span>
                              </button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="mx-3 opacity-60" />

        {/* Group 2: Dynamic Nested Collapsible Mechanism Domain Groups */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-sidebar-foreground/55">
            Simulations ({machines.length})
          </SidebarGroupLabel>
          {groupedDomains.length > 0 && (
            <SidebarGroupAction
              title={allExpanded ? "Collapse all domains" : "Expand all domains"}
              onClick={handleToggleAllGroups}
              className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
            >
              <ChevronsUpDown className="size-3.5" />
              <span className="sr-only">
                {allExpanded ? "Collapse all domains" : "Expand all domains"}
              </span>
            </SidebarGroupAction>
          )}

          <SidebarGroupContent>
            <SidebarMenu>
              {groupedDomains.map((group) => {
                const GroupIcon = getDomainIcon(group.id)
                const isGroupOpen = !collapsedDomains[group.id]
                const hasActiveChild =
                  currentView === "mechanism" &&
                  group.machines.some((m) => m.id === activeMachine?.id)

                return (
                  <Collapsible
                    key={group.id}
                    open={isGroupOpen}
                    onOpenChange={(open) =>
                      setCollapsedDomains((prev) => ({
                        ...prev,
                        [group.id]: !open,
                      }))
                    }
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={`${group.label} (${group.machines.length})`}
                          isActive={hasActiveChild && !isGroupOpen}
                          onClick={() => {
                            playMechanicalClick()
                            if (state === "collapsed") {
                              setOpen(true)
                              setCollapsedDomains((prev) => ({
                                ...prev,
                                [group.id]: false,
                              }))
                            }
                          }}
                        >
                          <GroupIcon
                            className="size-4 shrink-0 text-[var(--iso-claude-orange)]"
                          />
                          <span className="truncate font-medium">
                            {group.label}
                          </span>
                          <span className="ml-auto flex items-center gap-1.5 group-data-[collapsible=icon]:hidden">
                            <span className="rounded-sm bg-sidebar-accent/80 px-1.5 py-0.25 font-mono text-[10px] tabular-nums text-sidebar-foreground/70">
                              {group.machines.length}
                            </span>
                            <ChevronRight className="size-3.5 text-sidebar-foreground/50 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                          </span>
                        </SidebarMenuButton>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {group.machines.map((machine) => {
                            const MachineIcon = getCategoryIcon(machine.category)
                            const isCurrent =
                              currentView === "mechanism" &&
                              activeMachine?.id === machine.id

                            return (
                              <SidebarMenuSubItem key={machine.id}>
                                <SidebarMenuSubButton
                                  asChild
                                  size="sm"
                                  isActive={isCurrent}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playMechanicalClick()
                                      onSelectMachine(machine)
                                    }}
                                    className="w-full cursor-pointer justify-between text-left"
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <MachineIcon className="size-3.5 shrink-0 text-[var(--iso-claude-orange)] opacity-90" />
                                      <span className="truncate">
                                        {machine.shortName}
                                      </span>
                                    </span>
                                    {isCurrent && (
                                      <span
                                        className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </button>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            )
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                )
              })}
              {groupedDomains.length === 0 && (
                <div className="px-2 py-2 text-xs text-sidebar-foreground/55 group-data-[collapsible=icon]:hidden">
                  No active models
                </div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="mx-3 opacity-60" />

        {/* Group 3: System (Development Telemetry & Settings) */}
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-wider text-sidebar-foreground/55">
            System
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <Collapsible
                open={devGroupOpen}
                onOpenChange={setDevGroupOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      isActive={currentView === "development"}
                      onClick={() => {
                        playMechanicalClick()
                        onNavigate("development")
                        if (state === "collapsed") {
                          setOpen(true)
                        }
                      }}
                      tooltip="Development Telemetry"
                    >
                      <Terminal className="size-4 shrink-0" />
                      <span className="font-medium">Development</span>
                      <ChevronRight className="ml-auto size-3.5 text-sidebar-foreground/50 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {DEVELOPMENT_SECTIONS.map((section) => {
                        const SectionIcon = section.icon
                        const isSectionActive =
                          currentView === "development" &&
                          activeDevelopmentSection === section.id

                        return (
                          <SidebarMenuSubItem key={section.id}>
                            <SidebarMenuSubButton
                              asChild
                              size="sm"
                              isActive={isSectionActive}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  playMechanicalClick()
                                  onNavigateDevelopmentSection(section.id)
                                }}
                                className="w-full cursor-pointer text-left"
                              >
                                <SectionIcon className="size-3.5 shrink-0 opacity-75" />
                                <span className="truncate">{section.label}</span>
                              </button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "settings"}
                  onClick={() => {
                    playMechanicalClick()
                    onNavigate("settings")
                  }}
                  tooltip="System Settings"
                >
                  <Settings className="size-4 shrink-0" />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer Status */}
      <SidebarFooter className="border-t border-sidebar-border/80 p-3">
        <div className="flex items-center justify-between group-data-[collapsible=icon]:justify-center">
          <div className="flex items-center gap-2" title="RK4 Physics Solver Ready">
            <span className="size-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[11px] text-sidebar-foreground/65 group-data-[collapsible=icon]:hidden">
              RK4 Solver Ready
            </span>
          </div>
          <Badge
            variant="secondary"
            className="font-mono text-[10px] group-data-[collapsible=icon]:hidden"
          >
            v1.0.0
          </Badge>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
