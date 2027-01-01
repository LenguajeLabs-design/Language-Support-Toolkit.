import type { CSSProperties } from 'react'

const LETTERS: [RegExp, string[]][] = [
  [/spanish|español/i, ['ñ', 'á', '¿', 'é', '¡', 'ó', 'll']],
  [/french|français/i, ['ç', 'é', 'œ', 'à', 'ê', 'ù', 'ï']],
  [/chinese|mandarin|cantonese|中文/i, ['家', '爱', '书', '学', '话', '友', '字']],
  [/japanese|日本語/i, ['あ', '本', 'い', '家', 'う', 'え', 'お']],
  [/korean|한국어/i, ['가', '나', '책', '다', '집', '라', '말']],
  [/german|deutsch/i, ['ß', 'ä', 'ö', 'ü', 'Ä', 'Ö', 'Ü']],
  [/arabic|العربية/i, ['ب', 'ت', 'ج', 'ل', 'م', 'ن', 'ع']],
]
const MIXED = ['a', 'ñ', '书', 'é', '가', 'ß', 'あ']

/** Sideways drift (px) and start delay (s) of each letter. */
const FLIGHT = [[-70, 0], [46, 0.15], [-22, 0.32], [84, 0.46], [-104, 0.6], [16, 0.75], [62, 0.9]]

/** Letters that drift up once from the Copy button, in the home language the teacher named. */
export function RisingLetters({ homeLanguage = '' }: { homeLanguage?: string }) {
  const named = LETTERS.filter(([pattern]) => pattern.test(homeLanguage)).map(([, letters]) => letters)
  const letters = named.length ? FLIGHT.map((_, index) => named[index % named.length][index]) : MIXED
  return <span className="rising-letters" aria-hidden="true">{letters.map((letter, index) => <span key={index} style={{ '--drift': `${FLIGHT[index][0]}px`, '--wait': `${FLIGHT[index][1]}s` } as CSSProperties}>{letter}</span>)}</span>
}
