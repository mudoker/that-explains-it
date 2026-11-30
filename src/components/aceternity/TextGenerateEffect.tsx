import * as React from "react"
import { motion, stagger, useAnimate } from "motion/react"
import { cn } from "@/lib/utils"

export function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.4,
}: {
  words: string
  className?: string
  filter?: boolean
  duration?: number
}) {
  const [scope, animate] = useAnimate()
  const wordsArray = words.split(" ")

  React.useEffect(() => {
    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
        y: 0,
      },
      {
        duration: duration,
        delay: stagger(0.06),
        type: "spring",
        damping: 20,
        stiffness: 150,
      }
    )
  }, [animate, duration, filter])

  return (
    <div className={cn("font-bold", className)}>
      <motion.div ref={scope} className="inline-block">
        {wordsArray.map((word, idx) => (
          <motion.span
            key={word + idx}
            className="inline-block opacity-0 mr-1.5"
            style={{
              filter: filter ? "blur(8px)" : "none",
              transform: "translateY(10px)",
            }}
          >
            {word}
          </motion.span>
        ))}
      </motion.div>
    </div>
  )
}
