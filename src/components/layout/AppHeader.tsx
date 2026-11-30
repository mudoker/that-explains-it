import {
  Sun,
  Moon,
  Laptop,
  Search,
  ChevronDown,
  Box,
  Flame,
} from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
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
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"
import type { NavView } from "./AppSidebar"

interface AppHeaderProps {
  currentView: NavView
  onNavigate: (view: NavView) => void
  activeMachine: MachineDefinition
  onSelectMachine: (machine: MachineDefinition) => void
  onOpenCommand: () => void
}

export function AppHeader({
  currentView,
  onNavigate,
  activeMachine,
  onSelectMachine,
  onOpenCommand,
}: AppHeaderProps) {
  const { theme, setTheme } = useTheme()

  const viewTitles: Record<NavView, string> = {
    landing: "Showcase Landing",
    home: "Mechanism Workbench",
    mechanism: activeMachine.name,
    settings: "System Settings",
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/70 px-4 apple-glass shadow-2xs">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="h-4" />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink
                onClick={() => onNavigate("home")}
                className="cursor-pointer hover:text-foreground text-xs"
              >
                That Explains It
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium text-xs">
                {viewTitles[currentView]}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        {/* Quick Mechanism Selector Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="hidden sm:flex h-8 gap-2 text-xs">
              <Box className="size-3.5 text-muted-foreground" />
              <span className="max-w-[130px] truncate">{activeMachine.shortName}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-mono text-[10px] uppercase text-muted-foreground">
              Select Mechanism Stage
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {MACHINES.map((m) => (
              <DropdownMenuItem
                key={m.id}
                onClick={() => {
                  onSelectMachine(m)
                  onNavigate("mechanism")
                }}
                className="justify-between text-xs"
              >
                <span>{m.shortName}</span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {m.category}
                </Badge>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Command Search Shortcut Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenCommand}
          className="h-8 gap-2 px-2.5 text-xs text-muted-foreground"
        >
          <Search className="size-3.5" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="pointer-events-none hidden h-4.5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
            ⌘K
          </kbd>
        </Button>

        {/* Theme Mode Toggle Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 apple-press" aria-label="Toggle theme">
              {theme === "light" ? (
                <Sun className="size-4" />
              ) : theme === "dark" ? (
                <Moon className="size-4" />
              ) : theme === "sand" ? (
                <Flame className="size-4 text-amber-600 dark:text-amber-500" />
              ) : (
                <Laptop className="size-4" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")} className="gap-2 text-xs">
              <Sun className="size-4" /> Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")} className="gap-2 text-xs">
              <Moon className="size-4" /> Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("sand")} className="gap-2 text-xs">
              <Flame className="size-4 text-amber-600" /> Warm Sandy
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")} className="gap-2 text-xs">
              <Laptop className="size-4" /> System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
