import * as React from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

interface MacbookMockupProps {
  children?: React.ReactNode
  className?: string
}

export function MacbookMockup({ children, className }: MacbookMockupProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  // Smooth perspective tilt as you scroll into the device
  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.8], [25, 0, -5])
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.8], [0.88, 1, 0.96])
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0.4, 1])

  return (
    <div
      ref={containerRef}
      className={cn("perspective-[1400px] flex flex-col items-center justify-center py-12", className)}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          transformStyle: "preserve-3d",
        }}
        className="relative flex flex-col items-center w-full max-w-5xl px-4"
      >
        {/* Screen Bezel & Lid */}
        <div className="relative w-full aspect-16/10 rounded-2xl bg-[#0d0f12] p-2.5 sm:p-3.5 shadow-2xl border border-neutral-700/60 ring-1 ring-white/10">
          {/* Camera Notch */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-3.5 sm:h-4.5 bg-[#000000] rounded-b-lg flex items-center justify-center gap-1.5 z-20">
            <span className="size-1 rounded-full bg-[#1c4e80] shadow-xs" />
            <span className="size-0.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          {/* Screen Display Content */}
          <div className="relative size-full rounded-xl overflow-hidden bg-background border border-neutral-800 shadow-inner">
            {children}
          </div>

          {/* Glare Reflection overlay */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-white/10 rounded-2xl" />
        </div>

        {/* Hinge */}
        <div className="w-[18%] h-3 bg-gradient-to-b from-[#1a1c20] to-[#0a0a0d] rounded-b-md shadow-md border-x border-neutral-700/40" />

        {/* Unibody Aluminum Keyboard Base */}
        <div className="relative w-[106%] max-w-[1080px] bg-gradient-to-b from-[#22242a] via-[#1a1c22] to-[#14151a] rounded-b-3xl p-4 sm:p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] border-t border-neutral-600/50 border-x border-b border-neutral-800/80">
          {/* Thumb indent cutout */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-1.5 bg-[#121316] rounded-b-md border-b border-neutral-700/30" />

          {/* Keyboard Deck & Speaker Grills */}
          <div className="grid grid-cols-12 gap-2 sm:gap-4 items-center">
            {/* Left Speaker Grill */}
            <div className="col-span-1 hidden sm:flex flex-col gap-1 items-center opacity-40">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="flex gap-0.5">
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                </div>
              ))}
            </div>

            {/* Keyboard Keys Layout */}
            <div className="col-span-12 sm:col-span-10 flex flex-col gap-1 bg-[#101114] p-2 sm:p-3 rounded-xl border border-neutral-800 shadow-inner">
              {/* Function Row */}
              <div className="flex gap-1 justify-between text-[8px] font-mono text-neutral-400">
                {["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "⏻"].map((k) => (
                  <div key={k} className="flex-1 h-3.5 sm:h-4.5 rounded-[3px] bg-[#1a1c20] border border-neutral-700/50 flex items-center justify-center shadow-xs">
                    {k}
                  </div>
                ))}
              </div>

              {/* Number Row */}
              <div className="flex gap-1 justify-between text-[9px] font-mono text-neutral-400">
                {["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "+", "delete"].map((k) => (
                  <div key={k} className={cn("h-4.5 sm:h-6 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs", k === "delete" ? "flex-[1.5]" : "flex-1")}>
                    {k}
                  </div>
                ))}
              </div>

              {/* QWERTY Row */}
              <div className="flex gap-1 justify-between text-[9px] font-mono text-neutral-300">
                {["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"].map((k) => (
                  <div key={k} className={cn("h-4.5 sm:h-6 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs", k === "tab" ? "flex-[1.4]" : "flex-1")}>
                    {k}
                  </div>
                ))}
              </div>

              {/* ASDF Row */}
              <div className="flex gap-1 justify-between text-[9px] font-mono text-neutral-300">
                {["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"].map((k) => (
                  <div key={k} className={cn("h-4.5 sm:h-6 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs", k === "caps" || k === "return" ? "flex-[1.7]" : "flex-1")}>
                    {k}
                  </div>
                ))}
              </div>

              {/* ZXCV Row */}
              <div className="flex gap-1 justify-between text-[9px] font-mono text-neutral-300">
                {["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"].map((k, i) => (
                  <div key={k + i} className={cn("h-4.5 sm:h-6 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs", k === "shift" ? "flex-[2.1]" : "flex-1")}>
                    {k}
                  </div>
                ))}
              </div>

              {/* Spacebar Row */}
              <div className="flex gap-1 justify-between text-[9px] font-mono text-neutral-400">
                {["fn", "control", "option", "⌘ cmd"].map((k) => (
                  <div key={k} className="flex-1 h-5 sm:h-6.5 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs">
                    {k}
                  </div>
                ))}
                {/* Spacebar */}
                <div className="flex-[5.5] h-5 sm:h-6.5 rounded-[3px] bg-[#22252c] border border-neutral-700/50 shadow-xs" />
                {["⌘ cmd", "option", "◀", "▲▼", "▶"].map((k) => (
                  <div key={k} className="flex-1 h-5 sm:h-6.5 rounded-[3px] bg-[#1e2025] border border-neutral-700/50 flex items-center justify-center shadow-xs">
                    {k}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Speaker Grill */}
            <div className="col-span-1 hidden sm:flex flex-col gap-1 items-center opacity-40">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="flex gap-0.5">
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                  <span className="size-0.5 rounded-full bg-neutral-400" />
                </div>
              ))}
            </div>
          </div>

          {/* Glass Force Touch Trackpad */}
          <div className="mx-auto mt-3 sm:mt-5 w-44 sm:w-64 h-16 sm:h-24 rounded-xl bg-gradient-to-b from-[#1b1c21] to-[#15161a] border border-neutral-700/40 shadow-inner" />
        </div>
      </motion.div>
    </div>
  )
}
