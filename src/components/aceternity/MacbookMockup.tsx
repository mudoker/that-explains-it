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
  Power,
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
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  // Apple-style perspective dynamics as user scrolls past the device
  const rotateX = useTransform(scrollYProgress, [0, 0.45, 0.85], [18, 0, -6])
  const scale = useTransform(scrollYProgress, [0, 0.45, 0.85], [0.92, 1, 0.96])
  const opacity = useTransform(scrollYProgress, [0, 0.15], [0.5, 1])

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full flex flex-col items-center justify-center py-6 sm:py-12 [perspective:1400px]",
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
        className="relative flex flex-col items-center w-full max-w-[940px] px-2 sm:px-4"
      >
        {/* ================= 1. SCREEN LID ================= */}
        <div className="relative w-full aspect-16/10 rounded-2xl sm:rounded-3xl bg-[#0a0a0c] p-2.5 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-neutral-700/60 ring-1 ring-white/10 z-20">
          {/* Apple Camera Notch */}
          <div className="absolute top-2.5 sm:top-4 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-3.5 sm:h-4.5 bg-[#000000] rounded-b-xl flex items-center justify-center gap-2 z-30 shadow-xs border-b border-neutral-800/60">
            {/* Camera lens reflection */}
            <span className="size-1.5 rounded-full bg-[#162a45] ring-1 ring-[#1f3f6e] shadow-xs" />
            {/* Green webcam indicator */}
            <span className="size-1 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_4px_#10b981]" />
          </div>

          {/* Retina Glass Display Content (Contains Three.js WebGL Simulation) */}
          <div className="relative size-full rounded-xl sm:rounded-2xl overflow-hidden bg-background border border-neutral-800/80 shadow-inner">
            {children}
          </div>

          {/* Glare Glass Reflection Overlay */}
          {showGradient && (
            <div className="pointer-events-none absolute inset-0 bg-linear-to-tr from-transparent via-white/3 to-white/8 rounded-2xl sm:rounded-3xl" />
          )}
        </div>

        {/* ================= 2. HINGE CYLINDER ================= */}
        <div className="relative w-3/5 sm:w-1/2 h-3 sm:h-4 bg-linear-to-b from-[#18191d] via-[#101114] to-[#08080a] rounded-b-md shadow-md border-x border-neutral-700/50 z-10 -mt-0.5 flex items-center justify-center">
          <div className="w-1/3 h-[1px] bg-neutral-600/40 rounded-full" />
        </div>

        {/* ================= 3. 3D UNIBODY KEYBOARD BASE ================= */}
        <div
          style={{
            transform: "rotateX(28deg) translateY(-14px)",
            transformOrigin: "top center",
          }}
          className="relative w-full rounded-b-2xl sm:rounded-b-3xl bg-linear-to-b from-[#24262c] via-[#1c1d22] to-[#121316] p-3 sm:p-5 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] border-t border-neutral-600/40 border-x border-b border-neutral-800 z-10"
        >
          {/* Top Edge Metallic Specular Highlight */}
          <div className="absolute top-0 inset-x-8 h-[1px] bg-linear-to-r from-transparent via-white/20 to-transparent" />

          {/* Keyboard Deck Layout: Left Speaker + Sunken Keypad + Right Speaker */}
          <div className="relative flex items-center justify-between gap-2 sm:gap-4 w-full">
            {/* Left Acoustic Speaker Grill */}
            <SpeakerGrid className="hidden sm:block" />

            {/* Sunken Keyboard Well */}
            <div className="flex-1 bg-[#090a0d] rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.85),0_1px_1px_rgba(255,255,255,0.06)] border border-neutral-800/90">
              <Keypad />
            </div>

            {/* Right Acoustic Speaker Grill */}
            <SpeakerGrid className="hidden sm:block" />
          </div>

          {/* Glass Force Touch Trackpad */}
          <div className="relative mx-auto mt-3 sm:mt-5 w-48 sm:w-72 h-18 sm:h-26 rounded-xl sm:rounded-2xl bg-linear-to-b from-[#1b1c21] via-[#17181c] to-[#131417] border border-neutral-700/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6),0_1px_2px_rgba(255,255,255,0.04)] flex items-center justify-center">
            {/* Subtle center click divider line */}
            <div className="w-1.5 h-[1px] bg-neutral-600/40 rounded-full" />
          </div>

          {/* Front Opening Thumb Notch */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-16 sm:w-20 h-1.5 sm:h-2 bg-[#090a0c] rounded-b-md border-b border-x border-neutral-700/40 shadow-inner" />
        </div>
      </motion.div>
    </div>
  )
}

{/* ================= MICRO-PERFORATED SPEAKER GRILL ================= */}
function SpeakerGrid({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "w-6 sm:w-10 h-32 sm:h-44 rounded-lg opacity-40 shadow-inner",
        className
      )}
      style={{
        backgroundImage: "radial-gradient(circle, #8e95a5 0.75px, transparent 0.75px)",
        backgroundSize: "3.5px 3.5px",
      }}
    />
  )
}

{/* ================= AUTHENTIC APPLE MACBOOK KEYPAD ================= */}
function Keypad() {
  return (
    <div className="flex flex-col gap-[3px] sm:gap-[4px] w-full select-none font-mono">
      {/* Row 1: Function Keys */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn className="flex-[1.4]" label="esc" textSize="text-[8px] sm:text-[9px]" />
        <KBtn label={<Sun className="size-2 sm:size-2.5" />} subLabel="F1" />
        <KBtn label={<Sun className="size-2.5 sm:size-3" />} subLabel="F2" />
        <KBtn label={<Search className="size-2 sm:size-2.5" />} subLabel="F3" />
        <KBtn label={<Mic className="size-2 sm:size-2.5" />} subLabel="F4" />
        <KBtn label={<Moon className="size-2 sm:size-2.5" />} subLabel="F5" />
        <KBtn label={<SkipBack className="size-2 sm:size-2.5" />} subLabel="F6" />
        <KBtn label={<Play className="size-2 sm:size-2.5" />} subLabel="F7" />
        <KBtn label={<SkipForward className="size-2 sm:size-2.5" />} subLabel="F8" />
        <KBtn label={<VolumeX className="size-2 sm:size-2.5" />} subLabel="F9" />
        <KBtn label={<Volume1 className="size-2 sm:size-2.5" />} subLabel="F10" />
        <KBtn label={<Volume2 className="size-2 sm:size-2.5" />} subLabel="F11" />
        <KBtn label="F12" subLabel="" />
        {/* Touch ID / Power key */}
        <KBtn
          className="flex-[1.2] bg-[#0c0d10]"
          label={<Power className="size-2 sm:size-2.5 text-neutral-400" />}
        />
      </div>

      {/* Row 2: Numbers */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn label="~" subLabel="`" />
        <KBtn label="!" subLabel="1" />
        <KBtn label="@" subLabel="2" />
        <KBtn label="#" subLabel="3" />
        <KBtn label="$" subLabel="4" />
        <KBtn label="%" subLabel="5" />
        <KBtn label="^" subLabel="6" />
        <KBtn label="&" subLabel="7" />
        <KBtn label="*" subLabel="8" />
        <KBtn label="(" subLabel="9" />
        <KBtn label=")" subLabel="0" />
        <KBtn label="_" subLabel="-" />
        <KBtn label="+" subLabel="=" />
        <KBtn className="flex-[1.6]" label="delete" align="right" />
      </div>

      {/* Row 3: QWERTY */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn className="flex-[1.6]" label="tab" align="left" />
        <KBtn label="Q" />
        <KBtn label="W" />
        <KBtn label="E" />
        <KBtn label="R" />
        <KBtn label="T" />
        <KBtn label="Y" />
        <KBtn label="U" />
        <KBtn label="I" />
        <KBtn label="O" />
        <KBtn label="P" />
        <KBtn label="{" subLabel="[" />
        <KBtn label="}" subLabel="]" />
        <KBtn label="|" subLabel="\" />
      </div>

      {/* Row 4: ASDF */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn
          className="flex-[1.9]"
          label={
            <span className="flex items-center gap-1">
              <span className="size-1 rounded-full bg-emerald-500 shadow-[0_0_3px_#10b981]" />
              <span>caps lock</span>
            </span>
          }
          align="left"
        />
        <KBtn label="A" />
        <KBtn label="S" />
        <KBtn label="D" />
        <KBtn label="F" />
        <KBtn label="G" />
        <KBtn label="H" />
        <KBtn label="J" />
        <KBtn label="K" />
        <KBtn label="L" />
        <KBtn label=":" subLabel=";" />
        <KBtn label='"' subLabel="'" />
        <KBtn className="flex-[1.9]" label="return" align="right" />
      </div>

      {/* Row 5: ZXCV */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn className="flex-[2.4]" label="shift" align="left" />
        <KBtn label="Z" />
        <KBtn label="X" />
        <KBtn label="C" />
        <KBtn label="V" />
        <KBtn label="B" />
        <KBtn label="N" />
        <KBtn label="M" />
        <KBtn label="<" subLabel="," />
        <KBtn label=">" subLabel="." />
        <KBtn label="?" subLabel="/" />
        <KBtn className="flex-[2.4]" label="shift" align="right" />
      </div>

      {/* Row 6: Modifiers & Spacebar */}
      <div className="flex gap-[3px] sm:gap-[4px] w-full">
        <KBtn
          className="flex-[1.2]"
          label={
            <span className="flex items-center gap-0.5">
              <Globe className="size-2 sm:size-2.5" />
              <span>fn</span>
            </span>
          }
        />
        <KBtn className="flex-[1.1]" label="control" />
        <KBtn
          className="flex-[1.2]"
          label={
            <span className="flex items-center gap-0.5">
              <Option className="size-2 sm:size-2.5" />
              <span>opt</span>
            </span>
          }
        />
        <KBtn
          className="flex-[1.5]"
          label={
            <span className="flex items-center gap-0.5">
              <Command className="size-2 sm:size-2.5" />
              <span>cmd</span>
            </span>
          }
        />
        {/* Spacebar */}
        <div className="flex-[6.2] h-6 sm:h-7.5 rounded-[4px] sm:rounded-[5px] bg-linear-to-b from-[#1b1c21] to-[#141519] border border-neutral-700/60 shadow-[0_1px_2px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)] cursor-default" />
        <KBtn
          className="flex-[1.5]"
          label={
            <span className="flex items-center gap-0.5">
              <Command className="size-2 sm:size-2.5" />
              <span>cmd</span>
            </span>
          }
        />
        <KBtn
          className="flex-[1.2]"
          label={
            <span className="flex items-center gap-0.5">
              <Option className="size-2 sm:size-2.5" />
              <span>opt</span>
            </span>
          }
        />
        {/* Arrow Keys Cluster (Inverted-T) */}
        <div className="flex-[2] flex gap-[2px] items-end h-6 sm:h-7.5">
          <KBtn className="flex-1 h-3 sm:h-3.5" label="◀" textSize="text-[6px] sm:text-[7px]" />
          <div className="flex-1 flex flex-col gap-[2px]">
            <KBtn className="w-full h-3 sm:h-3.5" label="▲" textSize="text-[6px] sm:text-[7px]" />
            <KBtn className="w-full h-3 sm:h-3.5" label="▼" textSize="text-[6px] sm:text-[7px]" />
          </div>
          <KBtn className="flex-1 h-3 sm:h-3.5" label="▶" textSize="text-[6px] sm:text-[7px]" />
        </div>
      </div>
    </div>
  )
}

{/* ================= INDIVIDUAL KEY COMPONENT ================= */}
interface KBtnProps {
  label: React.ReactNode
  subLabel?: React.ReactNode
  className?: string
  textSize?: string
  align?: "left" | "center" | "right"
}

function KBtn({
  label,
  subLabel,
  className,
  textSize = "text-[7px] sm:text-[9px]",
  align = "center",
}: KBtnProps) {
  return (
    <div
      className={cn(
        "flex-1 h-6 sm:h-7.5 rounded-[4px] sm:rounded-[5px] bg-linear-to-b from-[#1c1d22] to-[#121316] border border-neutral-700/60 shadow-[0_1.5px_2px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)] flex flex-col justify-center px-1 text-neutral-300 font-medium cursor-default transition-transform active:scale-95",
        align === "left" && "items-start",
        align === "center" && "items-center",
        align === "right" && "items-end",
        textSize,
        className
      )}
    >
      {subLabel !== undefined ? (
        <div className="flex flex-col items-center leading-none">
          <span className="text-neutral-400 text-[6px] sm:text-[8px]">{label}</span>
          <span className="text-neutral-200 text-[7px] sm:text-[9px] font-semibold">{subLabel}</span>
        </div>
      ) : (
        <span className="leading-tight">{label}</span>
      )}
    </div>
  )
}
