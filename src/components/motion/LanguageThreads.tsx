import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/use-reduced-motion'

/**
 * Three ribbons, one per language signal in the field note, that start loose
 * and gather as they reach it. The active signal's ribbon brightens while the
 * others recede. Adapted from LinguaFlow Teacher's LanguageThreads.
 *
 * Decorative only: hidden from assistive technology and ignores the pointer.
 * Stops drawing when paused, off screen, in a background tab, or when the
 * visitor prefers reduced motion (one still frame is drawn instead).
 */

/** Coral, gold and teal: cause, sequence and evidence. Matches --signal in motion.css. */
const RIBBON_HUES = [14, 43, 168]
const STRANDS = 13
const POINTS = 72

type Path = {
  /** Height the ribbons enter and leave at, as a share of the canvas. */
  from: number
  to: number
  /** How far apart they drift where they are loosest. */
  spread: number
  /** How far across the canvas they gather, 0 to 1. */
  gather: number
}

const WIDE: Path = { from: 0.9, to: 0.16, spread: 0.3, gather: 0.6 }
/** On small screens the ribbons have a strip of their own above the note. */
const NARROW: Path = { from: 0.42, to: 0.6, spread: 0.36, gather: 0.7 }

interface LanguageThreadsProps {
  /** Ribbon to bring forward, or null to show all three evenly. */
  activeIndex?: number | null
  paused?: boolean
}

const smooth = (v: number) => v * v * (3 - 2 * v)

export function LanguageThreads({
  activeIndex = null,
  paused = false,
}: LanguageThreadsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()

  // Read inside the draw loop, so changing step never restarts the animation.
  const live = useRef({ activeIndex, still: paused || reduced })
  const wake = useRef<() => void>(() => {})

  useEffect(() => {
    live.current = { activeIndex, still: paused || reduced }
    wake.current()
  }, [activeIndex, paused, reduced])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let time = 4
    let visible = true
    const emphasis = RIBBON_HUES.map(() => 0.5)

    function draw() {
      if (!ctx || !width) return
      const path = width > 680 ? WIDE : NARROW
      const ribbonWidth = Math.min(56, Math.max(26, width * 0.045))

      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      RIBBON_HUES.forEach((hue, r) => {
        const e = emphasis[r]
        const phase = r * 1.7
        ctx.lineWidth = 0.7 + e * 0.5

        for (let s = 0; s < STRANDS; s++) {
          const across = s / (STRANDS - 1) - 0.5
          const edge = 1 - Math.abs(across) * 0.9
          const alpha = 0.46 * edge * (0.12 + e * 0.88)
          ctx.strokeStyle = `hsl(${hue} 72% 64% / ${alpha})`
          ctx.beginPath()
          for (let p = 0; p <= POINTS; p++) {
            const u = p / POINTS
            const centre = path.from + (path.to - path.from) * smooth(u)
            // Loose where they enter, close together at `gather`, opening a little after.
            const loose = u < path.gather
              ? 1 - 0.86 * smooth(u / path.gather)
              : 0.14 + 0.4 * smooth((u - path.gather) / (1 - path.gather))
            const weave =
              Math.sin(u * (4.2 + r * 0.55) + time * (0.2 + r * 0.025) + phase) * 0.72 +
              Math.sin(u * 9 - time * 0.16 + phase * 2) * 0.16 +
              (r - 1) * 0.3
            const twist = Math.cos(u * 6.4 + time * 0.24 + phase + across * 0.9)
            const y = height * (centre + path.spread * loose * weave) + across * ribbonWidth * twist
            const x = u * width
            if (p === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
      })
    }

    function tick(now: number) {
      frame = 0
      const { activeIndex: active, still } = live.current
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
      last = now

      let settling = false
      emphasis.forEach((value, i) => {
        const target = active === null ? 0.5 : active === i ? 1 : 0.16
        const next = still ? target : value + (target - value) * Math.min(1, dt * 5)
        settling ||= Math.abs(target - next) > 0.005
        emphasis[i] = next
      })
      if (!still) time += dt

      draw()
      if (visible && !document.hidden && (!still || settling)) request()
      else last = 0
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    wake.current = () => { if (visible) request(); }

    const resize = new ResizeObserver(([entry]) => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = entry.contentRect.width
      height = entry.contentRect.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
      wake.current()
    })
    resize.observe(canvas)

    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake.current()
    })
    onScreen.observe(canvas)

    // Resume with the tab.
    const onVisibility = () => wake.current()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(frame)
      wake.current = () => {}
      resize.disconnect()
      onScreen.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas ref={canvasRef} aria-hidden="true" />
  )
}
