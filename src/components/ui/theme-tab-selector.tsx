import { useTheme } from "@/components/theme-provider"
import { motion } from "motion/react"
import { Sun, Moon, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { playMechanicalClick } from "@/lib/audio"

export interface ThemeTabSelectorProps {
  className?: string
  size?: "sm" | "default"
  showLabels?: boolean
}

export function ThemeTabSelector({
  className,
  size = "sm",
  showLabels = false,
}: ThemeTabSelectorProps) {
  const { theme, setTheme } = useTheme()

  const tabs = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "sand", label: "Sand", icon: Sparkles },
  ] as const

  const currentTheme = theme === "sand" ? "sand" : theme === "dark" ? "dark" : "light"

  return (
    <div
      role="radiogroup"
      aria-label="Theme selector tabs"
      className={cn(
        "inline-flex items-center p-1 rounded-xl bg-muted/80 backdrop-blur-md border border-border/60 shadow-inner",
        className
      )}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = currentTheme === tab.id
        return (
          <button
            key={tab.id}
            role="radio"
            aria-checked={isActive}
            onClick={() => {
              playMechanicalClick()
              setTheme(tab.id)
            }}
            className={cn(
              "relative z-10 flex items-center justify-center gap-1.5 rounded-lg transition-colors duration-200 select-none",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
              isActive
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground/80 font-medium"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="active-theme-pill"
                transition={{
                  type: "spring",
                  stiffness: 450,
                  damping: 32,
                }}
                className="absolute inset-0 bg-background rounded-lg shadow-sm border border-border/50 z-[-1]"
              />
            )}
            <Icon
              className={cn(
                size === "sm" ? "size-3.5" : "size-4",
                tab.id === "sand" && isActive && "text-amber-600 dark:text-amber-500",
                tab.id === "dark" && isActive && "text-blue-500 dark:text-blue-400",
                tab.id === "light" && isActive && "text-amber-500"
              )}
            />
            {showLabels && <span className="capitalize">{tab.label}</span>}
          </button>
        )
      })}
    </div>
  )
}
