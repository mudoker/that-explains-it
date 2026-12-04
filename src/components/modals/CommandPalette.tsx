import * as React from "react"
import {
  LayoutDashboard,
  Settings,
  Flame,
  Sun,
  Moon,
  Laptop,
  BarChart3,
  GitCommitHorizontal,
  GitFork,
  Sparkles,
  Terminal,
  Wrench,
  Layers,
} from "lucide-react"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command"
import type { MachineDefinition } from "@/types/machine"
import { getCategoryIcon } from "@/data/category-icons"
import type {
  DashboardSectionId,
  DevelopmentSectionId,
  NavView,
} from "@/components/layout/AppSidebar"
import { useTheme } from "@/components/theme-provider"

interface CommandPaletteProps {
  machines: MachineDefinition[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (view: NavView) => void
  onNavigateDashboardSection: (section: DashboardSectionId) => void
  onNavigateDevelopmentSection: (section: DevelopmentSectionId) => void
  onSelectMachine: (machine: MachineDefinition) => void
}

export function CommandPalette({
  machines,
  open,
  onOpenChange,
  onNavigate,
  onNavigateDashboardSection,
  onNavigateDevelopmentSection,
  onSelectMachine,
}: CommandPaletteProps) {
  const { setTheme } = useTheme()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        onOpenChange(!open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [open, onOpenChange])

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Engineering Studio Command Palette"
      description="Jump to dashboard sections, development telemetry, 3D simulations, or themes."
    >
      <CommandInput placeholder="Search pages, mechanisms, commits, or themes..." />
      <CommandList>
        <CommandEmpty>No matching commands found.</CommandEmpty>

        <CommandGroup heading="Website Dashboard">
          <CommandItem
            onSelect={() => {
              onNavigate("dashboard")
              onOpenChange(false)
            }}
          >
            <LayoutDashboard className="mr-2 size-4" />
            <span>Dashboard · Platform Overview</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDashboardSection("charts")
              onOpenChange(false)
            }}
          >
            <BarChart3 className="mr-2 size-4" />
            <span>Dashboard · Catalog Analytics</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDashboardSection("diagrams")
              onOpenChange(false)
            }}
          >
            <GitFork className="mr-2 size-4" />
            <span>Dashboard · Domain Maps</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDashboardSection("directory")
              onOpenChange(false)
            }}
          >
            <Wrench className="mr-2 size-4" />
            <span>Dashboard · Simulation Directory</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Development & System">
          <CommandItem
            onSelect={() => {
              onNavigate("development")
              onOpenChange(false)
            }}
          >
            <Terminal className="mr-2 size-4" />
            <span>Development Telemetry</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDevelopmentSection("charts")
              onOpenChange(false)
            }}
          >
            <Sparkles className="mr-2 size-4" />
            <span>Development · Velocity &amp; Churn</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDevelopmentSection("architecture")
              onOpenChange(false)
            }}
          >
            <Layers className="mr-2 size-4" />
            <span>Development · Architecture &amp; Skills</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigateDevelopmentSection("commits")
              onOpenChange(false)
            }}
          >
            <GitCommitHorizontal className="mr-2 size-4" />
            <span>Development · Commit History</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigate("settings")
              onOpenChange(false)
            }}
          >
            <Settings className="mr-2 size-4" />
            <span>System Settings</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={`3D Mechanism Simulations (${machines.length})`}>
          {machines.map((m) => {
            const IconComp = getCategoryIcon(m.category)
            return (
              <CommandItem
                key={m.id}
                onSelect={() => {
                  onSelectMachine(m)
                  onOpenChange(false)
                }}
              >
                <IconComp className="mr-2 size-4" />
                <span>{m.name}</span>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {m.category}
                </span>
              </CommandItem>
            )
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Theme Settings">
          <CommandItem
            onSelect={() => {
              setTheme("light")
              onOpenChange(false)
            }}
          >
            <Sun className="mr-2 size-4" />
            <span>Switch to Light Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("dark")
              onOpenChange(false)
            }}
          >
            <Moon className="mr-2 size-4" />
            <span>Switch to Dark Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("sand")
              onOpenChange(false)
            }}
          >
            <Flame className="mr-2 size-4 text-amber-600" />
            <span>Switch to Warm Sandy Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("system")
              onOpenChange(false)
            }}
          >
            <Laptop className="mr-2 size-4" />
            <span>Sync with System Theme</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
