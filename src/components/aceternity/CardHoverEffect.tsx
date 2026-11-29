import * as React from "react"
import { motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

export function Card3D({
  children,
  className,
  containerClassName,
  onClick,
}: {
  children: React.ReactNode
  className?: string
  containerClassName?: string
  onClick?: () => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Apple Design spring configuration: critically damped, zero bounce, smooth settle
  const mouseXSpring = useSpring(x, { damping: 25, stiffness: 180, mass: 0.5 })
  const mouseYSpring = useSpring(y, { damping: 25, stiffness: 180, mass: 0.5 })

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7.5deg", "-7.5deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7.5deg", "7.5deg"])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={cn("perspective-[1000px] cursor-pointer", containerClassName)}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", damping: 20, stiffness: 250 }}
        className={cn(
          "relative rounded-2xl border border-border/80 bg-card/75 backdrop-blur-sm transition-colors duration-200 hover:border-primary/50 shadow-xs hover:shadow-md",
          className
        )}
      >
        {children}
      </motion.div>
    </div>
  )
}
