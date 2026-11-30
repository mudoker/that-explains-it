import * as React from "react"
import { cn } from "@/lib/utils"

export function Meteors({
  number = 20,
  className,
}: {
  number?: number
  className?: string
}) {
  const styles = React.useMemo(() => {
    return Array.from({ length: number }).map((_, idx) => ({
      left: `${((idx * 47) % 800) - 400}px`,
      animationDelay: `${((idx * 19) % 7) * 0.12 + 0.2}s`,
      animationDuration: `${((idx * 23) % 6) + 3}s`,
    }))
  }, [number])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {styles.map((style, idx) => (
        <span
          key={"meteor" + idx}
          className={cn(
            "animate-meteor-effect absolute top-1/2 left-1/2 h-0.5 w-0.5 rounded-[9999px] bg-primary/60 shadow-[0_0_0_1px_#ffffff10] rotate-[215deg]",
            "before:content-[''] before:absolute before:top-1/2 before:transform before:-translate-y-[50%] before:w-[50px] before:h-[1px] before:bg-linear-to-r before:from-primary/80 before:to-transparent",
            className
          )}
          style={{
            top: 0,
            left: style.left,
            animationDelay: style.animationDelay,
            animationDuration: style.animationDuration,
          }}
        />
      ))}
    </div>
  )
}
