import type { CSSProperties } from 'react'

/** Brings a line into focus one word at a time. Label the heading itself, so it is read out whole. */
export function FlowWords({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split(' ').map((word, index) => <span key={index}>{index > 0 && ' '}<span className="flow-word" style={{ '--word': from + index } as CSSProperties}>{word}</span></span>)}</>
}

/**
 * The published HTML starts its entrances before the app mounts over it.
 * Carrying the time already spent across stops them from playing twice.
 */
export function elapsedSincePaint(): string {
  const [paint] = performance.getEntriesByType('paint')
  return paint ? `${Math.round(performance.now() - paint.startTime)}ms` : '0ms'
}
