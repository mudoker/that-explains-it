import { useEffect, useState, useRef } from "react"
import { motion, useInView } from "motion/react"
import { cn } from "@/lib/utils"

export interface EncryptedTextProps {
  text: string
  className?: string
  encryptedClassName?: string
  revealedClassName?: string
  revealDelayMs?: number
  flipDelayMs?: number
  charset?: string
}

const DEFAULT_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?"

export const EncryptedText = ({
  text,
  className,
  encryptedClassName = "text-primary/70 font-mono",
  revealedClassName = "text-foreground",
  revealDelayMs = 40,
  flipDelayMs = 50,
  charset = DEFAULT_CHARSET,
}: EncryptedTextProps) => {
  const containerRef = useRef<HTMLSpanElement>(null)
  const isInView = useInView(containerRef, { once: true })
  const [revealedCount, setRevealedCount] = useState<number>(0)
  const [scrambleChars, setScrambleChars] = useState<string[]>([])

  useEffect(() => {
    if (!isInView || !text) return

    let cancelled = false
    const startTime = performance.now()
    let lastFlip = startTime

    const frame = (now: number) => {
      if (cancelled) return

      const elapsed = now - startTime
      const count = Math.min(
        text.length,
        Math.floor(elapsed / Math.max(1, revealDelayMs))
      )
      setRevealedCount(count)

      if (count < text.length) {
        if (now - lastFlip >= flipDelayMs || lastFlip === startTime) {
          setScrambleChars(
            text.split("").map((c, i) => {
              if (i < count || c === " ") return c
              return charset[Math.floor(Math.random() * charset.length)]
            })
          )
          lastFlip = now
        }
        requestAnimationFrame(frame)
      } else {
        setRevealedCount(text.length)
      }
    }

    const rafId = requestAnimationFrame(frame)
    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
    }
  }, [isInView, text, revealDelayMs, flipDelayMs, charset])

  return (
    <motion.span ref={containerRef} className={cn("inline-block", className)}>
      {text.split("").map((char, index) => {
        const isRevealed = index < revealedCount
        const displayChar = isRevealed ? char : (scrambleChars[index] ?? char)
        return (
          <span
            key={index}
            className={cn(isRevealed ? revealedClassName : encryptedClassName)}
          >
            {displayChar}
          </span>
        )
      })}
    </motion.span>
  )
}
