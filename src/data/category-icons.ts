import {
  Activity,
  Binary,
  Bot,
  Box,
  BrainCircuit,
  Car,
  Cog,
  Cpu,
  Droplets,
  HeartPulse,
  Network,
  Plane,
  Router,
  Speaker,
  Thermometer,
  Watch,
  type LucideIcon,
} from "lucide-react"
import type { MachineCategory } from "@/types/machine"

/** One icon per machine category (shared by every model in that category). */
export const CATEGORY_ICONS: Record<MachineCategory, LucideIcon> = {
  Aerospace: Plane,
  "HVAC / Thermal": Thermometer,
  "Consumer Tech": Speaker,
  Horology: Watch,
  Biomedical: HeartPulse,
  Automotive: Car,
  Hydraulics: Droplets,
  Robotics: Bot,
  "Deep Learning": BrainCircuit,
  "Distributed Systems": Network,
  Networking: Router,
  Algorithms: Binary,
}

/** One icon per domain group (sidebar folders, domain maps). */
export const DOMAIN_ICONS: Record<string, LucideIcon> = {
  aerospace: Plane,
  mechanical: Cog,
  biomedical: Activity,
  "ai-systems": Cpu,
  dsa: Binary,
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category as MachineCategory] ?? Box
}

export function getDomainIcon(domainId: string): LucideIcon {
  return DOMAIN_ICONS[domainId] ?? Box
}
