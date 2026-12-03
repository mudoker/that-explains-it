import React, { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "@/lib/utils"

export interface CoverProps {
  children?: React.ReactNode
  className?: string
}

export const Cover = ({ children, className }: CoverProps) => {
  const [hovered, setHovered] = useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [beamPositions, setBeamPositions] = useState<number[]>([])

  useEffect(() => {
    if (ref.current) {
      setContainerWidth(ref.current.clientWidth ?? 0)
      const height = ref.current.clientHeight ?? 0
      const count = Math.max(3, Math.floor(height / 14))
      const positions = Array.from({ length: count }, (_, i) => (i + 1) * (height / (count + 1)))
      setBeamPositions(positions)
    }
  }, [])

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      ref={ref}
      className={cn(
        "relative hover:bg-neutral-900 group/cover inline-block dark:bg-neutral-900 bg-neutral-100 px-2.5 py-0.5 transition duration-200 rounded-lg cursor-pointer",
        className
      )}
    >
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.2 } }}
            className="h-full w-full overflow-hidden absolute inset-0 rounded-lg pointer-events-none"
          >
            <motion.div
              animate={{
                translateX: ["-100%", "100%"],
              }}
              transition={{
                translateX: {
                  duration: 1.8,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatType: "loop",
                },
              }}
              className="w-1/2 h-full bg-linear-to-r from-transparent via-primary/30 to-transparent transform -skew-x-12"
            />
          </motion.div>
        )}
      </AnimatePresence>
      {beamPositions.map((pos, index) => (
        <Beam
          key={index}
          hovered={hovered}
          duration={index % 2 === 0 ? 1.6 : 2.2}
          delay={index * 0.15}
          width={containerWidth}
          style={{
            top: `${pos}px`,
          }}
        />
      ))}
      <motion.span
        key={String(hovered)}
        animate={{
          scale: hovered ? 0.98 : 1,
          x: hovered ? [0, -1, 1, -1, 0] : 0,
        }}
        exit={{
          filter: "none",
          scale: 1,
          x: 0,
        }}
        transition={{
          duration: 0.2,
          x: { duration: 0.2, repeat: Infinity, repeatType: "loop" },
          scale: { duration: 0.2 },
        }}
        className={cn(
          "inline-block relative z-20 text-neutral-900 dark:text-white transition duration-200",
          hovered && "text-white"
        )}
      >
        {children}
      </motion.span>
      <CircleIcon className="absolute -right-[2px] -top-[2px]" />
      <CircleIcon className="absolute -bottom-[2px] -right-[2px]" />
      <CircleIcon className="absolute -left-[2px] -top-[2px]" />
      <CircleIcon className="absolute -bottom-[2px] -left-[2px]" />
    </div>
  )
}

export const Beam = ({
  className,
  delay,
  duration,
  hovered,
  width = 600,
  style,
}: {
  className?: string
  delay?: number
  duration?: number
  hovered?: boolean
  width?: number
  style?: React.CSSProperties
}) => {
  return (
    <motion.div
      style={style}
      className={cn(
        "absolute left-0 top-0 w-full h-[1px] bg-linear-to-r from-transparent via-primary to-transparent opacity-0 pointer-events-none",
        hovered && "opacity-100",
        className
      )}
      animate={
        hovered
          ? {
              x: [-width, width],
              opacity: [0, 1, 0],
            }
          : {}
      }
      transition={{
        duration: duration ?? 3.5,
        repeat: Infinity,
        repeatType: "loop",
        delay: delay ?? 0,
        ease: "linear",
      }}
    />
  )
}

export const CircleIcon = ({
  className,
}: {
  className?: string
}) => {
  return (
    <div
      className={cn(
        "pointer-events-none animate-pulse size-1.5 rounded-full bg-primary/70 opacity-60 group-hover/cover:bg-primary group-hover/cover:opacity-100 transition-opacity",
        className
      )}
    />
  )
}
