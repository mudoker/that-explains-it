import * as React from "react"
import createGlobe from "cobe"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

interface GlobeProps {
  className?: string
}

export function WorldGlobe({ className }: GlobeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const pointerInteracting = React.useRef<number | null>(null)
  const pointerInteractionMovement = React.useRef(0)
  const phiRef = React.useRef(0)
  const { theme } = useTheme()

  React.useEffect(() => {
    let width = 0
    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth
      }
    }
    window.addEventListener("resize", onResize)
    onResize()

    const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
    const isSand = theme === "sand"

    // Theme-adjusted colors
    const baseColor: [number, number, number] = isDark
      ? [0.15, 0.2, 0.3]
      : isSand
        ? [0.85, 0.78, 0.68]
        : [0.85, 0.88, 0.92]

    const markerColor: [number, number, number] = isDark
      ? [0.2, 0.8, 1.0]
      : isSand
        ? [0.8, 0.45, 0.2]
        : [0.1, 0.45, 0.9]

    const glowColor: [number, number, number] = isDark
      ? [0.1, 0.2, 0.4]
      : isSand
        ? [0.92, 0.82, 0.7]
        : [0.8, 0.85, 0.95]

    let animationFrameId: number
    const globe = createGlobe(canvasRef.current!, {
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width: width * 2,
      height: width * 2,
      phi: 0,
      theta: 0.25,
      dark: isDark ? 1 : 0,
      diffuse: 1.4,
      mapSamples: 16000,
      mapBrightness: isDark ? 6 : isSand ? 3 : 4,
      baseColor,
      markerColor,
      glowColor,
      opacity: 0.9,
      markers: [
        // Global engineering telemetry hubs
        { location: [37.7749, -122.4194], size: 0.08 }, // Silicon Valley
        { location: [40.7128, -74.006], size: 0.07 }, // New York
        { location: [51.5074, -0.1278], size: 0.08 }, // London
        { location: [48.8566, 2.3522], size: 0.06 }, // Paris
        { location: [35.6762, 139.6503], size: 0.09 }, // Tokyo
        { location: [1.3521, 103.8198], size: 0.07 }, // Singapore
        { location: [25.2048, 55.2708], size: 0.07 }, // Dubai
        { location: [-33.8688, 151.2093], size: 0.06 }, // Sydney
        { location: [52.52, 13.405], size: 0.06 }, // Berlin
        { location: [47.3769, 8.5417], size: 0.08 }, // Zurich (Horology hub)
      ],
      arcs: [
        // Transcontinental simulation telemetry lines
        { from: [37.7749, -122.4194], to: [35.6762, 139.6503] }, // Silicon Valley -> Tokyo
        { from: [40.7128, -74.006], to: [51.5074, -0.1278] }, // New York -> London
        { from: [51.5074, -0.1278], to: [47.3769, 8.5417] }, // London -> Zurich
        { from: [47.3769, 8.5417], to: [35.6762, 139.6503] }, // Zurich -> Tokyo
        { from: [35.6762, 139.6503], to: [1.3521, 103.8198] }, // Tokyo -> Singapore
        { from: [1.3521, 103.8198], to: [-33.8688, 151.2093] }, // Singapore -> Sydney
      ],
      arcColor: markerColor,
      arcWidth: 1.2,
      arcHeight: 0.35,
    })

    const animate = () => {
      if (!pointerInteracting.current) {
        phiRef.current += 0.003
      }
      globe.update({
        phi: phiRef.current + pointerInteractionMovement.current,
        width: width * 2,
        height: width * 2,
      })
      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrameId)
      globe.destroy()
      window.removeEventListener("resize", onResize)
    }
  }, [theme])

  return (
    <div
      className={cn(
        "relative mx-auto aspect-square w-full max-w-[640px] items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing",
        className
      )}
      onPointerDown={(e) => {
        pointerInteracting.current = e.clientX - pointerInteractionMovement.current
        canvasRef.current?.style.setProperty("cursor", "grabbing")
      }}
      onPointerUp={() => {
        pointerInteracting.current = null
        canvasRef.current?.style.setProperty("cursor", "grab")
      }}
      onPointerOut={() => {
        pointerInteracting.current = null
        canvasRef.current?.style.setProperty("cursor", "grab")
      }}
      onMouseMove={(e) => {
        if (pointerInteracting.current !== null) {
          const delta = e.clientX - pointerInteracting.current
          pointerInteractionMovement.current = delta * 0.005
        }
      }}
      onTouchMove={(e) => {
        if (pointerInteracting.current !== null && e.touches[0]) {
          const delta = e.touches[0].clientX - pointerInteracting.current
          pointerInteractionMovement.current = delta * 0.005
        }
      }}
    >
      <canvas
        ref={canvasRef}
        className="size-full opacity-90 transition-opacity duration-500 [contain:layout_paint_size]"
      />
    </div>
  )
}
