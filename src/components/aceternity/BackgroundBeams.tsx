import { cn } from "@/lib/utils"

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-40 dark:opacity-20",
        className
      )}
    >
      <svg
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1400px] h-[700px] blur-[100px]"
        viewBox="0 0 1400 700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="450"
          cy="250"
          r="300"
          fill="currentColor"
          className="text-primary/20"
        />
        <circle
          cx="950"
          cy="200"
          r="260"
          fill="currentColor"
          className="text-primary/15"
        />
        <ellipse
          cx="700"
          cy="350"
          rx="450"
          ry="150"
          fill="currentColor"
          className="text-primary/10"
        />
      </svg>
    </div>
  )
}
