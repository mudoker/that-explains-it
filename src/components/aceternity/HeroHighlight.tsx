import React from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

export const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  return (
    <motion.span
      initial={{
        backgroundSize: "0% 100%",
      }}
      animate={{
        backgroundSize: "100% 100%",
      }}
      transition={{
        duration: 1.5,
        ease: "linear",
        delay: 0.4,
      }}
      style={{
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left center",
        display: "inline",
      }}
      className={cn(
        "relative inline-block pb-0.5 px-1.5 rounded-sm bg-linear-to-r from-primary/25 via-primary/20 to-primary/10 dark:from-primary/30 dark:to-primary/15 text-foreground",
        className
      )}
    >
      {children}
    </motion.span>
  )
}
