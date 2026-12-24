import {
  Activity,
  Binary,
  Bot,
  Box,
  BrainCircuit,
  Car,
  Cpu,
  Droplets,
  Fan,
  Flame,
  HeartPulse,
  LockKeyhole,
  Monitor,
  Network,
  Plane,
  Router,
  ShieldCheck,
  Speaker,
  Thermometer,
  Watch,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import type { MachineCategory } from "@/types/machine"

/** One icon per machine category (shared by every model in that category). */
export const CATEGORY_ICONS: Record<MachineCategory, LucideIcon> = {
  Aerospace: Plane,
  "HVAC / Thermal": Thermometer,
  "Home Appliances": Fan,
  "Consumer Electronics": Monitor,
  Audio: Speaker,
  "Everyday Mechanics": Flame,
  Horology: Watch,
  Biomedical: HeartPulse,
  Automotive: Car,
  Hydraulics: Droplets,
  Robotics: Bot,
  "Deep Learning": BrainCircuit,
  "Distributed Systems": Network,
  Networking: Router,
  Algorithms: Binary,
  Cryptography: ShieldCheck,
  "AI Agents": Bot,
}

/** One icon per domain group (sidebar folders, domain maps). */
export const DOMAIN_ICONS: Record<string, LucideIcon> = {
  aerospace: Plane,
  automotive: Car,
  "home-hvac": Wind,
  "electronics-audio": Monitor,
  "everyday-mechanics": Wrench,
  biomedical: Activity,
  "ai-systems": Cpu,
  dsa: Binary,
  cryptography: LockKeyhole,
  "ai-agents": Bot,
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category as MachineCategory] ?? Box
}

export function getDomainIcon(domainId: string): LucideIcon {
  return DOMAIN_ICONS[domainId] ?? Box
}
