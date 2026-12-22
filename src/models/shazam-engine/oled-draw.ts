import type { LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import type { ShazamSolveResult } from "@/data/shazam-solver"

/**
 * Redraws the live smartphone OLED listening ring, waveform, and SNR status.
 */
export function drawShazamPhoneOled(
  panel: LiveInstrumentPanel,
  res: ShazamSolveResult,
  elapsed: number,
  isBroken: boolean
) {
  const ctx = panel.ctx
  if (!ctx) return
  const w = panel.canvas.width
  const h = panel.canvas.height
  ctx.fillStyle = "#161B26"
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = "#EC8B53"
  ctx.font = "bold 18px monospace"
  ctx.textAlign = "center"
  ctx.fillText("LISTENING", w / 2, 42)

  // Pulsing Shazam ring
  const r = 46 + (isBroken ? 0 : Math.sin(elapsed * 6) * 7)
  ctx.strokeStyle = isBroken ? "#DF6347" : "#38BDF8"
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(w / 2, 130, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = "#EC8B53"
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(w / 2, 130, r * 0.62, 0, Math.PI * 2)
  ctx.stroke()

  // Waveform + noise
  ctx.strokeStyle = res.isMatched ? "#66C282" : "#DF6347"
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let x = 18; x < w - 18; x += 6) {
    const norm = x / w
    const amp = 24 + Math.max(0, 10 - res.snrDb) * 1.1
    const y = 248 + Math.sin(norm * 18 + elapsed * 7) * Math.min(34, amp) * Math.sin(norm * Math.PI)
    if (x === 18) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.fillStyle = "#FAF7F0"
  ctx.font = "bold 15px monospace"
  ctx.fillText(`SNR ${res.snrDb} dB`, w / 2, 314)
  ctx.fillStyle = "#94A3B8"
  ctx.font = "13px monospace"
  ctx.fillText(`${res.clipSec}s · 11.025kHz`, w / 2, 338)
  panel.texture.needsUpdate = true
}
