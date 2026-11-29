import * as React from "react"
import {
  Search,
  ArrowRight,
  Wrench,
  Sliders,
  Boxes,
} from "lucide-react"
import { MACHINES } from "@/data/machines"
import type { MachineCategory, MachineDefinition } from "@/types/machine"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Card3D } from "@/components/aceternity/CardHoverEffect"
import { BorderBeam } from "@/components/aceternity/BorderBeam"
import { playMechanicalClick } from "@/lib/audio"

interface HomePageProps {
  onSelectMachine: (machine: MachineDefinition) => void
  activeMachineId?: string
}

const CATEGORIES: ("All" | MachineCategory)[] = [
  "All",
  "Aerospace",
  "Horology",
  "Biomedical",
  "Robotics",
  "Hydraulics",
]

export function HomePage({ onSelectMachine, activeMachineId }: HomePageProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState<"All" | MachineCategory>("All")

  const filteredMachines = React.useMemo(() => {
    return MACHINES.filter((m) => {
      const matchesCategory =
        selectedCategory === "All" || m.category === selectedCategory
      const matchesSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.tagline.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [searchQuery, selectedCategory])

  return (
    <div className="flex flex-col w-full min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mechanism Workbench</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Select an engineering mechanism to inspect its kinematics, solver equations, and 3D solids.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs gap-1.5 py-1 px-2.5">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            6 Physics Solvers Active
          </Badge>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 py-6">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className="h-8 text-xs shrink-0"
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search mechanisms, alloys, cycles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>
      </div>

      {/* Mechanisms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMachines.map((machine) => {
          const isActive = machine.id === activeMachineId
          return (
            <Card3D
              key={machine.id}
              className={`group relative overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer p-6 sm:p-7 rounded-2xl ${
                isActive ? "ring-2 ring-primary border-primary" : ""
              }`}
              onClick={() => {
                playMechanicalClick()
                onSelectMachine(machine)
              }}
            >
              {isActive && (
                <BorderBeam size={160} duration={8} colorFrom="#38bdf8" colorTo="#818cf8" />
              )}
              <CardHeader className="p-0 pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {machine.category}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {machine.dimensions.scale}
                  </span>
                </div>
                <CardTitle className="text-lg group-hover:text-primary transition-colors flex items-center justify-between">
                  <span>{machine.name}</span>
                  {isActive && (
                    <Badge variant="default" className="text-[10px] font-mono">
                      Active
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-xs line-clamp-2">
                  {machine.tagline}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 pt-2 flex flex-col gap-4">
                {/* Metric Summary Box */}
                <div className="rounded-lg bg-muted/60 p-3 flex flex-col gap-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-muted-foreground font-mono">
                      {machine.heroMetric.label}
                    </span>
                    <span className="font-serif text-lg font-bold">
                      {machine.heroMetric.initial}{" "}
                      <span className="text-xs italic font-normal text-muted-foreground">
                        {machine.heroMetric.unit}
                      </span>
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate font-mono">
                    {machine.operatingPoint}
                  </div>
                </div>

                {/* Subsystem Specs */}
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Wrench className="size-3.5" />
                    <span>{machine.parts.length} Components</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sliders className="size-3.5" />
                    <span>{machine.equations.length} Math Solvers</span>
                  </div>
                </div>

                {/* Card Action footer */}
                <div className="pt-2 border-t flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    {machine.dimensions.length} span
                  </span>
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs h-7">
                    <span>Inspect</span>
                    <ArrowRight className="size-3" />
                  </Button>
                </div>
              </CardContent>
            </Card3D>
          )
        })}
      </div>

      {filteredMachines.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl bg-muted/10 my-8">
          <Boxes className="size-10 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-base">No mechanisms matched</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Try adjusting your search query or selecting &quot;All&quot; categories.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery("")
              setSelectedCategory("All")
            }}
            className="mt-4 text-xs"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
