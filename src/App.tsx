import * as React from "react"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { AppSidebar, type NavView } from "@/components/layout/AppSidebar"
import { AppHeader } from "@/components/layout/AppHeader"
import { LandingPage } from "@/components/landing/LandingPage"
import { HomePage } from "@/components/home/HomePage"
import { MechanismStage } from "@/components/machine/MechanismStage"
import { SettingsPage } from "@/components/settings/SettingsPage"
import { CommandPalette } from "@/components/modals/CommandPalette"
import { MACHINES } from "@/data/machines"
import type { MachineDefinition } from "@/types/machine"

export function App() {
  const [currentView, setCurrentView] = React.useState<NavView>("landing")
  const [activeMachine, setActiveMachine] = React.useState<MachineDefinition>(MACHINES[0])
  const [commandOpen, setCommandOpen] = React.useState(false)

  const handleSelectMachine = (machine: MachineDefinition) => {
    setActiveMachine(machine)
    setCurrentView("mechanism")
  }

  return (
    <ThemeProvider defaultTheme="system" storageKey="that-explains-it-theme">
      <TooltipProvider delayDuration={150}>
        {currentView === "landing" ? (
          /* True Standalone Landing Page (No App Sidebar or Chrome) */
          <div className="min-h-screen w-full bg-background text-foreground flex flex-col">
            <LandingPage
              onExploreMechanisms={() => setCurrentView("home")}
              onSelectMachine={handleSelectMachine}
              onNavigate={setCurrentView}
              onOpenCommand={() => setCommandOpen(true)}
            />
          </div>
        ) : (
          /* Interactive Engineering Workbench Shell with Sidebar & App Header */
          <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen w-full bg-background text-foreground">
              {/* Vertical Navigation Sidebar */}
              <AppSidebar
                currentView={currentView}
                onNavigate={setCurrentView}
                activeMachine={activeMachine}
                onSelectMachine={handleSelectMachine}
              />

              {/* Main Application Inset */}
              <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-x-hidden">
                <AppHeader
                  currentView={currentView}
                  onNavigate={setCurrentView}
                  activeMachine={activeMachine}
                  onSelectMachine={handleSelectMachine}
                  onOpenCommand={() => setCommandOpen(true)}
                />

                <main className="flex-1 w-full overflow-y-auto">
                  {currentView === "home" && (
                    <HomePage
                      onSelectMachine={handleSelectMachine}
                      activeMachineId={activeMachine.id}
                    />
                  )}

                  {currentView === "mechanism" && (
                    <MechanismStage
                      key={activeMachine.id}
                      machine={activeMachine}
                      onNavigateHome={() => setCurrentView("home")}
                    />
                  )}

                  {currentView === "settings" && <SettingsPage />}
                </main>
              </SidebarInset>
            </div>
          </SidebarProvider>
        )}

        {/* Global Quick Command Palette (accessible everywhere via ⌘K) */}
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNavigate={setCurrentView}
          onSelectMachine={handleSelectMachine}
        />

        {/* Sonner Toast Notifications */}
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </ThemeProvider>
  )
}

export default App
