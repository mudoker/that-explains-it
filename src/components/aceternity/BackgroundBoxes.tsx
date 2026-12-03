import React, { useId } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

export interface BoxesCoreProps {
  className?: string
  rowCount?: number
  colCount?: number
}

const BOX_COLORS = [
  "var(--primary)",
  "#DF6347",
  "#F5C378",
  "#A6C8F0",
  "#B8DFB0",
  "#C490D1",
  "#8BE9FD",
]

export const BoxesCore = ({
  className,
  rowCount = 40,
  colCount = 30,
  ...rest
}: BoxesCoreProps) => {
  const baseId = useId()
  const rows = new Array(rowCount).fill(1)
  const cols = new Array(colCount).fill(1)

  return (
    <div
      style={{
        transform: `translate(-40%,-60%) skewX(-48deg) skewY(14deg) scale(0.675) rotate(0deg) translateZ(0)`,
      }}
      className={cn(
        "absolute -top-1/4 left-1/4 z-0 flex h-full w-full -translate-x-1/2 -translate-y-1/2 p-4 pointer-events-auto select-none",
        className
      )}
      {...rest}
    >
      {rows.map((_, i) => (
        <motion.div
          key={`row-${baseId}-${i}`}
          className="relative h-8 w-16 border-l border-slate-700/20 dark:border-slate-800/30"
        >
          {cols.map((_, j) => {
            const colorIndex = (i * 7 + j * 13) % BOX_COLORS.length
            const activeColor = BOX_COLORS[colorIndex]
            return (
              <motion.div
                whileHover={{
                  backgroundColor: activeColor,
                  transition: { duration: 0 },
                }}
                animate={{
                  transition: { duration: 2 },
                }}
                key={`col-${baseId}-${j}`}
                className="relative h-8 w-16 border-r border-t border-slate-700/15 dark:border-slate-800/25"
              >
                {j % 2 === 0 && i % 2 === 0 ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="pointer-events-none absolute -left-[22px] -top-[14px] h-6 w-10 stroke-[1] text-slate-700/30 dark:text-slate-600/30"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v12m6-6H6"
                    />
                  </svg>
                ) : null}
              </motion.div>
            )
          })}
        </motion.div>
      ))}
    </div>
  )
}

export const Boxes = React.memo(BoxesCore)
