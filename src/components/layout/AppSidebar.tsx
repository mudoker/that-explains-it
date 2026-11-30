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
  Cpu,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"

export type NavView = "landing" | "home" | "mechanism" | "settings"

interface AppSidebarProps {
  currentView: NavView
  onNavigate: (view: NavView) => void
  activeMachine: MachineDefinition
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

export function AppSidebar({
  currentView,
  onNavigate,
  activeMachine,
  onSelectMachine,
}: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" className="border-r border-border/60 bg-sidebar/80 apple-glass">
      {/* Brand Header */}
      <SidebarHeader className="border-b px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Cpu className="size-4.5" />
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="font-semibold text-sm tracking-tight leading-none">
              That Explains It
            </span>
            <span className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase">
              Mechanism Lab
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Core Views */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground">
            Platform Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "landing"}
                  onClick={() => onNavigate("landing")}
                  tooltip="Landing Showcase"
                >
                  <Compass className="size-4" />
                  <span>Landing Page</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "home"}
                  onClick={() => onNavigate("home")}
                  tooltip="Mechanism Workbench"
                >
                  <LayoutGrid className="size-4" />
                  <span>Home Workbench</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "mechanism"}
                  onClick={() => onNavigate("mechanism")}
                  tooltip="Active Mechanism Stage"
                >
                  <Box className="size-4" />
                  <span>Mechanism Stage</span>
                  <Badge variant="outline" className="ml-auto font-mono text-[10px] py-0 px-1.5">
                    3D
                  </Badge>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentView === "settings"}
                  onClick={() => onNavigate("settings")}
                  tooltip="System Settings"
                >
                  <Settings className="size-4" />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Mechanisms Catalog Vertical List */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground">
            Active Mechanisms
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MACHINES.map((machine) => {
                const IconComponent = MACHINE_ICONS[machine.id] ?? Cog
                const isCurrent = activeMachine.id === machine.id && currentView === "mechanism"

                return (
                  <SidebarMenuItem key={machine.id}>
                    <SidebarMenuButton
                      isActive={isCurrent}
                      onClick={() => {
                        onSelectMachine(machine)
                        onNavigate("mechanism")
                      }}
                      tooltip={machine.name}
                      className="justify-between"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <IconComponent className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{machine.shortName}</span>
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground group-data-[collapsible=icon]:hidden">
                        {machine.category.slice(0, 4)}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer Status */}
      <SidebarFooter className="border-t p-3">
        <div className="flex items-center justify-between group-data-[collapsible=icon]:justify-center">
          <div className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[11px] text-muted-foreground">RK4 Solver Ready</span>
          </div>
          <Badge variant="secondary" className="font-mono text-[10px] group-data-[collapsible=icon]:hidden">
            v1.0.0
          </Badge>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
