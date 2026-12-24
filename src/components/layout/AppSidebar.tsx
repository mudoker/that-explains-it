import * as React from "react"
import {
  LayoutDashboard,
  Settings,
  ChevronRight,
  Search,
  ChevronsUpDown,
  Terminal,
  Globe,
  Bot,
  type LucideIcon,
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

export type DashboardSectionId = "summary" | "charts" | "diagrams"
export type DevelopmentSectionId = "summary" | "charts" | "architecture" | "commits"

type DomainEntry =
  | { kind: "machine"; machine: MachineDefinition }
  | { kind: "subgroup"; id: string; label: string; icon: LucideIcon; machines: MachineDefinition[] }

const INNER_SUBGROUPS: { id: string; label: string; prefix: string; icon: LucideIcon }[] = [
  { id: "inner-internet", label: "The Internet", prefix: "internet-", icon: Globe },
  { id: "inner-agents", label: "AI Agents", prefix: "agent-", icon: Bot },
]

function partitionDomainItems(domainMachines: MachineDefinition[]): DomainEntry[] {
  const entries: DomainEntry[] = []
  const placed = new Set<string>()
  for (const machine of domainMachines) {
    const sg = INNER_SUBGROUPS.find((s) => machine.id.startsWith(s.prefix))
    if (!sg) {
      entries.push({ kind: "machine", machine })
      continue
    }
    if (placed.has(sg.id)) continue
    placed.add(sg.id)
    entries.push({
      kind: "subgroup",
      id: sg.id,
      label: sg.label,
      icon: sg.icon,
      machines: domainMachines.filter((m) => m.id.startsWith(sg.prefix)),
    })
  }
  return entries
}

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

export function AppSidebar({
  machines,
  currentView,
  onNavigate,
  activeMachine,
  onSelectMachine,
  onOpenCommand,
}: AppSidebarProps) {
  const { state, setOpen } = useSidebar()
  const [collapsedDomains, setCollapsedDomains] = React.useState<
    Record<string, boolean>
  >({})
  const [collapsedSubGroups, setCollapsedSubGroups] = React.useState<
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
    const updatedSub: Record<string, boolean> = {}
    INNER_SUBGROUPS.forEach((sg) => {
      updatedSub[sg.id] = nextCollapsed
    })
    setCollapsedDomains(updated)
    setCollapsedSubGroups(updatedSub)
  }

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {/* Brand Header + Quick Command Trigger */}
      <SidebarHeader className="gap-2.5 border-b border-sidebar-border/80 px-3 py-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            onNavigate("dashboard")
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg p-1 text-left transition-colors hover:bg-sidebar-accent/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-xs">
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
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "dashboard"}
                  onClick={() => {
                    playMechanicalClick()
                    onNavigate("dashboard")
                  }}
                  tooltip="Dashboard"
                >
                  <LayoutDashboard className="size-4 shrink-0 text-sidebar-primary" />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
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
                            className="size-4 shrink-0 text-sidebar-primary"
                          />
                          <span className="truncate">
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
                          {partitionDomainItems(group.machines).map((entry) => {
                            if (entry.kind === "subgroup") {
                              const SubIcon = entry.icon
                              const isSubOpen = !collapsedSubGroups[entry.id]
                              const hasActiveSub =
                                currentView === "mechanism" &&
                                entry.machines.some((m) => m.id === activeMachine?.id)
                              return (
                                <Collapsible
                                  key={entry.id}
                                  open={isSubOpen}
                                  onOpenChange={(open) =>
                                    setCollapsedSubGroups((prev) => ({
                                      ...prev,
                                      [entry.id]: !open,
                                    }))
                                  }
                                  className="group/sub-collapsible"
                                >
                                  <SidebarMenuSubItem>
                                    <CollapsibleTrigger asChild>
                                      <SidebarMenuSubButton
                                        asChild
                                        size="sm"
                                        isActive={hasActiveSub && !isSubOpen}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => playMechanicalClick()}
                                          className="w-full cursor-pointer justify-between text-left"
                                        >
                                          <span className="flex min-w-0 items-center gap-2">
                                            <SubIcon className="size-3.5 shrink-0 text-sidebar-primary opacity-90" />
                                            <span className="truncate font-medium">
                                              {entry.label}
                                            </span>
                                          </span>
                                          <span className="ml-auto flex shrink-0 items-center gap-1">
                                            {hasActiveSub && !isSubOpen && (
                                              <span
                                                className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                                                aria-hidden="true"
                                              />
                                            )}
                                            <span className="rounded-sm bg-sidebar-accent/80 px-1 py-0.25 font-mono text-[9.5px] tabular-nums text-sidebar-foreground/70">
                                              {entry.machines.length}
                                            </span>
                                            <ChevronRight className="size-3 text-sidebar-foreground/50 transition-transform duration-200 group-data-[state=open]/sub-collapsible:rotate-90" />
                                          </span>
                                        </button>
                                      </SidebarMenuSubButton>
                                    </CollapsibleTrigger>

                                    <CollapsibleContent>
                                      <SidebarMenuSub className="mr-0 pr-0">
                                        {entry.machines.map((machine) => {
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
                                                    <MachineIcon className="size-3.5 shrink-0 text-sidebar-primary opacity-90" />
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
                                  </SidebarMenuSubItem>
                                </Collapsible>
                              )
                            }

                            const { machine } = entry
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
                                      <MachineIcon className="size-3.5 shrink-0 text-sidebar-primary opacity-90" />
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
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "development"}
                  onClick={() => {
                    playMechanicalClick()
                    onNavigate("development")
                  }}
                  tooltip="Development Telemetry"
                >
                  <Terminal className="size-4 shrink-0 text-sidebar-primary" />
                  <span>Development</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "settings"}
                  onClick={() => {
                    playMechanicalClick()
                    onNavigate("settings")
                  }}
                  tooltip="System Settings"
                >
                  <Settings className="size-4 shrink-0 text-sidebar-primary" />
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
