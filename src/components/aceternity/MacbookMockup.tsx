import * as React from "react"
import { motion, useScroll, useTransform } from "motion/react"
import {
  Sun,
  Search,
  Mic,
  Moon,
  SkipBack,
  Play,
  SkipForward,
  VolumeX,
  Volume1,
  Volume2,
  Globe,
  Command,
  Option,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface MacbookMockupProps {
  children?: React.ReactNode
  className?: string
  showGradient?: boolean
}

export function MacbookMockup({
  children,
  className,
  showGradient = true,
}: MacbookMockupProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const screenRef = React.useRef<HTMLDivElement>(null)

  // Prevent outer page scrolling while mouse is over the MacBook screen
  React.useEffect(() => {
    const el = screenRef.current
    if (!el) return

    const stopOuterScroll = (e: WheelEvent) => {
      e.stopPropagation()
    }

    el.addEventListener("wheel", stopOuterScroll, { passive: true })
    return () => {
      el.removeEventListener("wheel", stopOuterScroll)
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  // Apple-grade subtle perspective dynamics as user scrolls past
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [6, 0, -2])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.98, 1, 0.99])
  const opacity = useTransform(scrollYProgress, [0, 0.15], [0.85, 1])

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full flex flex-col items-center justify-center py-6 sm:py-8 [perspective:1400px]",
        className
      )}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          transformStyle: "preserve-3d",
        }}
        className="relative flex flex-col items-center w-full max-w-[1020px] px-2 sm:px-4"
      >
        {/* ================= 1. RETINA DISPLAY LID ================= */}
        <div className="relative w-full aspect-16/10 rounded-t-2xl sm:rounded-t-3xl rounded-b-md bg-[#0a0b0e] p-2.5 sm:p-3.5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.12)] border-t border-x border-neutral-700/70 border-b border-neutral-900 z-20">
          {/* Top Edge Metallic Specular Chamfer Highlight */}
          <div className="absolute top-0 inset-x-12 h-[1px] bg-linear-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

          {/* Apple TrueDepth Camera Notch */}
          <div className="absolute top-2.5 sm:top-3.5 left-1/2 -translate-x-1/2 w-28 sm:w-36 h-3.5 sm:h-4.5 bg-[#000000] rounded-b-xl flex items-center justify-center gap-2 z-30 shadow-xs border-b border-neutral-800/80">
            {/* Camera lens with anti-reflective glass coating reflection */}
            <span className="size-1.5 rounded-full bg-[#162a45] ring-1 ring-[#1f3f6e] shadow-xs" />
            {/* Active camera green LED indicator */}
            <span className="size-1 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_4px_#10b981]" />
          </div>

          {/* Liquid Retina Display Container with scroll capture */}
          <div
            ref={screenRef}
            className="relative size-full rounded-t-xl sm:rounded-t-2xl rounded-b-sm overflow-hidden bg-background border border-neutral-800/90 shadow-inner"
          >
            {children}
          </div>

          {/* Glare Glass Reflection Sheen */}
          {showGradient && (
            <div className="pointer-events-none absolute inset-0 bg-linear-to-tr from-transparent via-white/3 to-white/7 rounded-t-2xl sm:rounded-t-3xl" />
          )}

          {/* Bottom Display Chin Chamfer */}
          <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-linear-to-r from-neutral-800 via-neutral-600 to-neutral-800" />
        </div>

        {/* ================= 2. SEAMLESS UNIBODY CLUTCH HINGE ================= */}
        {/* Full-width clutch well bridging lid and base with zero gaps */}
        <div className="relative w-full h-3 sm:h-4 bg-[#0d0e12] border-x border-neutral-700/60 z-15 flex items-center justify-center shadow-inner">
          {/* Left metallic pivot shoulder */}
          <div className="absolute left-6 sm:left-12 w-8 sm:w-16 h-[2px] bg-neutral-600/40 rounded-full" />
          {/* Center Space Black Clutch Barrel */}
          <div className="w-3/4 sm:w-2/3 h-2.5 sm:h-3 rounded-full bg-linear-to-b from-[#1b1c22] via-[#0d0e12] to-[#16171d] border border-neutral-700/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_2px_4px_rgba(0,0,0,0.8)] flex items-center justify-center">
            <div className="w-1/2 h-[1px] bg-neutral-600/60 rounded-full" />
          </div>
          {/* Right metallic pivot shoulder */}
          <div className="absolute right-6 sm:right-12 w-8 sm:w-16 h-[2px] bg-neutral-600/40 rounded-full" />
        </div>

        {/* ================= 3. 3D UNIBODY KEYBOARD BASE ================= */}
        <div
          style={{
            transform: "rotateX(20deg)",
            transformOrigin: "top center",
          }}
          className="relative w-full rounded-b-2xl sm:rounded-b-3xl bg-linear-to-b from-[#1e2026] via-[#17181c] to-[#0f1013] p-3 sm:p-5 shadow-[0_35px_80px_-15px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.09)] border-t border-neutral-600/40 border-x border-b border-neutral-800/90 z-10 -mt-[1px]"
        >
          {/* Top Deck Specular Aluminum Chamfer Line */}
          <div className="absolute top-0 inset-x-6 h-[1px] bg-linear-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

          {/* Keyboard Deck Layout: Left Speaker + Sunken Keypad + Right Speaker */}
          <div className="relative flex items-center justify-between gap-2 sm:gap-4 w-full">
            {/* Left Acoustic Speaker Grill */}
            <SpeakerGrid className="hidden sm:block" />

            {/* Sunken Keyboard Well */}
            <div className="flex-1 bg-[#060709] rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.92),0_1px_1px_rgba(255,255,255,0.05)] border border-neutral-800/90">
              <Keypad />
            </div>

            {/* Right Acoustic Speaker Grill */}
            <SpeakerGrid className="hidden sm:block" />
          </div>

          {/* Glass Force Touch Trackpad */}
          <div className="relative mx-auto mt-3 sm:mt-5 w-48 sm:w-72 h-16 sm:h-24 rounded-xl sm:rounded-2xl bg-linear-to-b from-[#1a1b20] via-[#151619] to-[#111215] border border-neutral-700/50 shadow-[inset_0_1px_2px_rgba(0,0,0,0.7),0_1px_2px_rgba(255,255,255,0.04)] flex items-center justify-center">
            {/* Subtle center click divider */}
            <div className="w-full h-[1px] bg-neutral-800/50" />
          </div>

          {/* Front Thumb Opening Notch (Display Lift Lip) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-1 sm:h-1.5 bg-[#090a0d] rounded-t-md border-t border-neutral-700/60 shadow-inner" />
        </div>
      </motion.div>
    </div>
  )
}

function SpeakerGrid({ className }: { className?: string }) {
  return (
    <div className={cn("w-7 sm:w-10 h-36 sm:h-44 flex flex-col justify-between py-2 select-none opacity-40", className)}>
      {Array.from({ length: 28 }).map((_, r) => (
        <div key={r} className="flex justify-between w-full">
          {Array.from({ length: 6 }).map((_, c) => (
            <span
              key={c}
              className="size-[1.5px] rounded-full bg-neutral-400 dark:bg-neutral-500"
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function Keypad() {
  return (
    <div className="flex flex-col gap-1 sm:gap-1.5 w-full select-none text-[9px] sm:text-[11px] font-mono text-neutral-300">
      {/* Row 1: Function Keys + Touch ID Key */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="esc" className="w-[8%] text-[8px]" />
        <Key icon={<Sun className="size-2.5" />} sub="F1" className="flex-1" />
        <Key icon={<Sun className="size-2.5" />} sub="F2" className="flex-1" />
        <Key icon={<Search className="size-2.5" />} sub="F3" className="flex-1" />
        <Key icon={<Mic className="size-2.5" />} sub="F4" className="flex-1" />
        <Key icon={<Moon className="size-2.5" />} sub="F5" className="flex-1" />
        <Key icon={<SkipBack className="size-2.5" />} sub="F6" className="flex-1" />
        <Key icon={<Play className="size-2.5" />} sub="F7" className="flex-1" />
        <Key icon={<SkipForward className="size-2.5" />} sub="F8" className="flex-1" />
        <Key icon={<VolumeX className="size-2.5" />} sub="F9" className="flex-1" />
        <Key icon={<Volume1 className="size-2.5" />} sub="F10" className="flex-1" />
        <Key icon={<Volume2 className="size-2.5" />} sub="F11" className="flex-1" />
        <Key label="F12" className="flex-1" />
        {/* Touch ID Sensor Key */}
        <div className="w-[8%] h-5 sm:h-7 rounded-sm sm:rounded-md bg-[#0a0a0c] border border-neutral-700/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.06)] flex items-center justify-center">
          <div className="size-3 sm:size-4 rounded-full border border-neutral-600/70 bg-[#121317] ring-1 ring-neutral-800" />
        </div>
      </div>

      {/* Row 2: Numbers & Symbols */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="~" sub="`" className="w-[6%]" />
        <Key label="!" sub="1" className="flex-1" />
        <Key label="@" sub="2" className="flex-1" />
        <Key label="#" sub="3" className="flex-1" />
        <Key label="$" sub="4" className="flex-1" />
        <Key label="%" sub="5" className="flex-1" />
        <Key label="^" sub="6" className="flex-1" />
        <Key label="&" sub="7" className="flex-1" />
        <Key label="*" sub="8" className="flex-1" />
        <Key label="(" sub="9" className="flex-1" />
        <Key label=")" sub="0" className="flex-1" />
        <Key label="_" sub="-" className="flex-1" />
        <Key label="+" sub="=" className="flex-1" />
        <Key label="delete" className="w-[10%] text-[8px]" />
      </div>

      {/* Row 3: QWERTY */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="tab" className="w-[9%] text-[8px]" />
        {["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "{", "}", "|"].map((k) => (
          <Key key={k} label={k} className="flex-1" />
        ))}
      </div>

      {/* Row 4: ASDF with Homing Nubs on F and J */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="caps" className="w-[11%] text-[8px]" />
        <Key label="A" className="flex-1" />
        <Key label="S" className="flex-1" />
        <Key label="D" className="flex-1" />
        <Key label="F" hasNub={true} className="flex-1" />
        <Key label="G" className="flex-1" />
        <Key label="H" className="flex-1" />
        <Key label="J" hasNub={true} className="flex-1" />
        <Key label="K" className="flex-1" />
        <Key label="L" className="flex-1" />
        <Key label=":" sub=";" className="flex-1" />
        <Key label='"' sub="'" className="flex-1" />
        <Key label="return" className="w-[11%] text-[8px]" />
      </div>

      {/* Row 5: ZXCV */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="shift" className="w-[14%] text-[8px]" />
        {["Z", "X", "C", "V", "B", "N", "M", "<", ">", "?"].map((k) => (
          <Key key={k} label={k} className="flex-1" />
        ))}
        <Key label="shift" className="w-[14%] text-[8px]" />
      </div>

      {/* Row 6: Spacebar and Inverted-T Arrows */}
      <div className="flex gap-1 sm:gap-1.5 w-full">
        <Key label="fn" icon={<Globe className="size-2 ml-0.5" />} className="w-[6%] text-[8px]" />
        <Key label="control" className="w-[7%] text-[8px]" />
        <Key label="option" icon={<Option className="size-2 ml-0.5" />} className="w-[7%] text-[8px]" />
        <Key label="command" icon={<Command className="size-2 ml-0.5" />} className="w-[9%] text-[8px]" />
        {/* Spacebar */}
        <Key label="" className="flex-1" />
        <Key label="command" icon={<Command className="size-2 ml-0.5" />} className="w-[9%] text-[8px]" />
        <Key label="option" icon={<Option className="size-2 ml-0.5" />} className="w-[7%] text-[8px]" />
        {/* Inverted-T Arrow Cluster */}
        <div className="flex gap-1 w-[13%]">
          <Key label="◀" className="flex-1 text-[8px]" />
          <div className="flex flex-col gap-0.5 flex-1">
            <Key label="▲" className="h-2.5 sm:h-3 text-[7px]" />
            <Key label="▼" className="h-2.5 sm:h-3 text-[7px]" />
          </div>
          <Key label="▶" className="flex-1 text-[8px]" />
        </div>
      </div>
    </div>
  )
}

function Key({
  label,
  sub,
  icon,
  className,
  hasNub = false,
}: {
  label?: string
  sub?: string
  icon?: React.ReactNode
  className?: string
  hasNub?: boolean
}) {
  return (
    <div
      className={cn(
        "relative h-5 sm:h-7 rounded-xs sm:rounded-sm bg-[#131418] hover:bg-[#1a1b21] transition-colors border border-neutral-700/60 shadow-[0_1px_1px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col items-center justify-center p-0.5 select-none",
        className
      )}
    >
      {icon && <span className="opacity-70">{icon}</span>}
      {label && <span className="font-medium tracking-tighter leading-none">{label}</span>}
      {sub && <span className="text-[7px] opacity-50 leading-none">{sub}</span>}
      {/* Tactile homing indicator nub on F and J keys */}
      {hasNub && (
        <span className="absolute bottom-0.5 sm:bottom-1 w-2 sm:w-2.5 h-[1px] bg-neutral-400/80 rounded-full" />
      )}
    </div>
  )
}
