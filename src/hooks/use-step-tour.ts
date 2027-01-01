import { useCallback, useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './use-reduced-motion'

const START_DELAY = 1500
const STEP_TIME = 2800

/**
 * Walks through `steps` once, then rests. The visitor can take over at any
 * point: choosing a step stops the tour, and `togglePaused` stops or replays it.
 * It never starts by itself when the visitor prefers reduced motion.
 *
 * @param hold keeps the tour from starting, e.g. while a dialog covers the page
 */
export function useStepTour<T extends string>(steps: readonly T[], hold: boolean) {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState<T | null>(null)
  const [paused, setPaused] = useState(reduced)
  const [touring, setTouring] = useState(!reduced)

  useEffect(() => {
    if (!reduced) return
    setPaused(true)
    setTouring(false)
  }, [reduced])

  useEffect(() => {
    if (!touring || hold) return
    let timer: ReturnType<typeof setTimeout>
    const show = (i: number) => {
      setActive(steps[i] ?? null)
      if (i < steps.length) timer = setTimeout(() => show(i + 1), STEP_TIME)
      else setTouring(false)
    }
    timer = setTimeout(() => show(0), START_DELAY)
    return () => clearTimeout(timer)
  }, [touring, hold, steps])

  const choose = useCallback((step: T | null) => {
    setTouring(false)
    setActive(step)
  }, [])

  const togglePaused = useCallback(() => {
    setPaused(!paused)
    setTouring(paused)
    if (paused) setActive(null)
  }, [paused])

  return { active, choose, paused, togglePaused }
}
