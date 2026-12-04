import { Search, ChevronDown, Box } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ThemeTabSelector } from "@/components/ui/theme-tab-selector"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { MachineDefinition } from "@/types/machine"
import type { NavView } from "./AppSidebar"

interface AppHeaderProps {
  machines: MachineDefinition[]
  currentView: NavView
  onNavigate: (view: NavView) => void
  activeMachine: MachineDefinition | null
  onSelectMachine: (machine: MachineDefinition) => void
  onOpenCommand: () => void
}

export function AppHeader({
  machines,
  currentView,
  onNavigate,
  activeMachine,
  onSelectMachine,
  onOpenCommand,
}: AppHeaderProps) {
  const viewTitles: Record<NavView, string> = {
    dashboard: "Platform Dashboard",
    development: "Development Telemetry",
    mechanism: activeMachine?.name ?? "3D Simulation Stage",
    settings: "System Settings",
    "not-found": "404 · Not Found",
    "network-error": "Network Error",
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-background/85 px-4 apple-glass">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="h-4" />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink
                onClick={() => onNavigate("dashboard")}
                className="cursor-pointer text-xs hover:text-foreground"
              >
                That Explains It
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage className="truncate text-xs font-medium">
                {viewTitles[currentView]}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        {/* Quick Mechanism Stage Launcher Dropdown */}
        {machines.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden h-8 gap-2 text-xs sm:flex"
              >
                <Box className="size-3.5 text-muted-foreground" />
                <span className="max-w-[130px] truncate">
                  {activeMachine?.shortName ?? machines[0].shortName}
                </span>
                <ChevronDown className="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-mono text-[10px] uppercase text-muted-foreground">
                Launch 3D Simulation ({machines.length})
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {machines.map((m) => (
                <DropdownMenuItem
                  key={m.id}
                  onClick={() => onSelectMachine(m)}
                  className="justify-between text-xs"
                >
                  <span className="truncate">{m.shortName}</span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {m.category}
                  </Badge>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Command Search Shortcut Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenCommand}
          className="h-8 gap-2 px-2.5 text-xs text-muted-foreground"
        >
          <Search className="size-3.5" />
          <span className="hidden sm:inline">Search…</span>
          <kbd className="pointer-events-none hidden h-4.5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
            ⌘K
          </kbd>
        </Button>

        {/* Animated Workspace Theme Tab Selector */}
        <ThemeTabSelector size="sm" showLabels={false} />
      </div>
    </header>
  )
}
