import * as React from "react"
import {
  Compass,
  LayoutGrid,
  Settings,
  Box,
  Wind,
  Watch,
  Activity,
  Cog,
  Flame,
  Droplets,
  Sun,
  Moon,
  Laptop,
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
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"
import type { NavView } from "@/components/layout/AppSidebar"
import { useTheme } from "@/components/theme-provider"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (view: NavView) => void
  onSelectMachine: (machine: MachineDefinition) => void
}

const MACHINE_ICONS: Record<string, React.ElementType> = {
  turbofan: Wind,
  tourbillon: Watch,
  "lvad-pump": Activity,
  "planetary-gearbox": Cog,
  "radial-engine": Flame,
  "piston-pump": Droplets,
}

export function CommandPalette({
  open,
  onOpenChange,
  onNavigate,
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
      title="Mechanism Command Palette"
      description="Quickly navigate pages or launch engineering simulations."
    >
      <CommandInput placeholder="Search mechanisms, pages, or themes..." />
      <CommandList>
        <CommandEmpty>No matching commands found.</CommandEmpty>

        <CommandGroup heading="Platform Pages">
          <CommandItem
            onSelect={() => {
              onNavigate("landing")
              onOpenChange(false)
            }}
          >
            <Compass className="size-4 mr-2" />
            <span>Landing Showcase</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigate("home")
              onOpenChange(false)
            }}
          >
            <LayoutGrid className="size-4 mr-2" />
            <span>Mechanism Workbench (Home)</span>
          </CommandItem>

          <CommandItem
            onSelect={() => {
              onNavigate("settings")
              onOpenChange(false)
            }}
          >
            <Settings className="size-4 mr-2" />
            <span>System Settings</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Engineering Mechanisms">
          {MACHINES.map((m) => {
            const IconComp = MACHINE_ICONS[m.id] ?? Box
            return (
              <CommandItem
                key={m.id}
                onSelect={() => {
                  onSelectMachine(m)
                  onNavigate("mechanism")
                  onOpenChange(false)
                }}
              >
                <IconComp className="size-4 mr-2" />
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
            <Sun className="size-4 mr-2" />
            <span>Switch to Light Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("dark")
              onOpenChange(false)
            }}
          >
            <Moon className="size-4 mr-2" />
            <span>Switch to Dark Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("sand")
              onOpenChange(false)
            }}
          >
            <Flame className="size-4 mr-2 text-amber-600" />
            <span>Switch to Warm Sandy Theme</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme("system")
              onOpenChange(false)
            }}
          >
            <Laptop className="size-4 mr-2" />
            <span>Sync with System Theme</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
