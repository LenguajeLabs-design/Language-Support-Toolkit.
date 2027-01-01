import { useEffect, useRef, useState } from 'react'

/**
 * For decoration that draws itself when scrolled to. It starts out finished, so the page is
 * complete without JavaScript; only something still below the screen is wound back to play.
 */
export function useDrawOnScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [draw, setDraw] = useState<'done' | 'waiting' | 'playing'>('done')
  useEffect(() => {
    const element = ref.current
    if (!element || element.getBoundingClientRect().top < window.innerHeight) return
    setDraw('waiting')
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setDraw('playing')
      observer.disconnect()
    }, { threshold: 0.35 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, draw }
}
